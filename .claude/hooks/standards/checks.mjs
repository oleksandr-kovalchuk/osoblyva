import { execFileSync, spawn, spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { env } from "node:process";

const SCRIPTS = ["typecheck", "lint", "test"];
const STANDARDS_DOCS = "docs/standards";
const ALL_BUT_DOCS = [":!docs", ":!*.md"];
const HANDLERS = { start: startTurn, tool: markToolUsed, stop: endTurn };
const STATE_FILES = {
  turnStart: "claude-turn-start",
  turnEnded: "claude-turn-ended",
  toolUsed: "claude-turn-tool-used",
  // Not stop_hook_active: other Stop hooks set it too
  failures: "claude-stop-failures",
  passed: "claude-checks-passed",
};
const UNSAFE_FILE_NAME_CHARS = /[^\w-]/g;
// Not shells: a dev server may run all session
const FILE_EDITING_TASKS = new Set(["subagent", "workflow", "teammate"]);
const FIX_ATTEMPTS = 3;
// Claude Code cuts output over 10,000 characters
const OUTPUT_CHARS = 9_000;
// Claude Code cancels the hook after 10
const CHECKS_TIMEOUT_MINUTES = 9;
const MINUTE_MS = 60_000;
const STALE_STATE_MS = 7 * 24 * 60 * MINUTE_MS;
const IS_WINDOWS = process.platform === "win32";

function startTurn({ root, gitDir, files }) {
  removeStaleState(gitDir);
  // A message or a task's report in the middle of a turn also runs this
  if (existsSync(files.turnStart) && !existsSync(files.turnEnded)) return;
  for (const file of [files.turnEnded, files.toolUsed, files.failures, files.passed]) rmSync(file, { force: true });
  writeFileSync(files.turnStart, hashChanges(root));
}

function markToolUsed({ files }) {
  writeFileSync(files.toolUsed, "");
  // Another Stop hook may have made Claude continue
  rmSync(files.turnEnded, { force: true });
}

async function endTurn({ root, files, backgroundTasks }) {
  if (!existsSync(files.turnStart)) return;
  if (backgroundTasks.some((task) => FILE_EDITING_TASKS.has(task.type))) return;
  const isClaudeFixing = await checkChanges(root, files);
  if (!isClaudeFixing) writeFileSync(files.turnEnded, "");
}

async function checkChanges(root, files) {
  // Without a tool, the changes aren't Claude's
  if (!existsSync(files.toolUsed)) return false;
  const changes = hashChanges(root);
  if (changes === read(files.turnStart) || changes === read(files.passed)) return false;

  const commands = listCheckCommands(root);
  const failure = await findFailure(commands, root);
  if (failure) return reportFailure(failure, commands, files.failures);
  rmSync(files.failures, { force: true });
  writeFileSync(files.passed, changes);
  return false;
}

function removeStaleState(gitDir) {
  const cutoff = Date.now() - STALE_STATE_MS;
  for (const name of readdirSync(gitDir)) {
    if (!Object.values(STATE_FILES).some((prefix) => name.startsWith(prefix))) continue;
    const file = join(gitDir, name);
    // Another session may remove it first
    if (statSync(file, { throwIfNoEntry: false })?.mtimeMs < cutoff) rmSync(file, { force: true });
  }
}

function hashChanges(root) {
  const untracked = runGit(root, ["ls-files", "-z", "-o", "--exclude-standard", "--", ...ALL_BUT_DOCS]) ?? "";
  // A nested repository is listed as a folder, which fails hash-object
  const paths = untracked
    .split("\0")
    .filter((path) => path && !path.endsWith("/"))
    .join("\n");
  return createHash("sha1")
    .update(runGit(root, ["ls-files", "-s", "--", ...ALL_BUT_DOCS]) ?? "")
    .update(runGit(root, ["diff", "--", ...ALL_BUT_DOCS]) ?? "")
    .update(paths)
    .update(paths ? (runGit(root, ["hash-object", "--stdin-paths"], paths) ?? "") : "")
    .digest("hex");
}

function listCheckCommands(root) {
  const docs = join(root, STANDARDS_DOCS);
  const stacks = existsSync(docs)
    ? readdirSync(docs, { withFileTypes: true }).filter((entry) => entry.isDirectory())
    : [];
  // Not by package.json: a Python project may have one too
  const pythonStack = stacks.find(({ name }) => readJson(join(docs, name, "versions.json")).registry === "pypi");
  if (!pythonStack) return SCRIPTS.map((script) => `pnpm ${script}`);
  const { scripts } = readJson(join(docs, pythonStack.name, "setup.json"));
  return SCRIPTS.map((script) => scripts[script]);
}

async function findFailure(commands, root) {
  const deadline = Date.now() + CHECKS_TIMEOUT_MINUTES * MINUTE_MS;
  for (const command of commands) {
    const { status, output, isTimedOut } = await runCommand(command, root, deadline - Date.now());
    if (status === 0) continue;
    const details = output.trimEnd().slice(-OUTPUT_CHARS) || `${command} failed without output (exit status ${status})`;
    return { command, details, isTimedOut };
  }
  return undefined;
}

function reportFailure({ command, details, isTimedOut }, commands, failuresFile) {
  const howToSeeIt = `run ${commands.join(", ")}\n${details}`;
  // Claude's retries would take as long
  if (isTimedOut) {
    tellDeveloper(`${command} didn't finish within ${CHECKS_TIMEOUT_MINUTES} minutes: ${howToSeeIt}`);
    return false;
  }
  const failures = Number(read(failuresFile) ?? 0) + 1;
  writeFileSync(failuresFile, String(failures));
  if (failures > FIX_ATTEMPTS) {
    tellDeveloper(`Checks still fail after ${FIX_ATTEMPTS} attempts to fix them: ${howToSeeIt}`);
    return false;
  }
  tellClaude(details);
  return true;
}

// "decision": "block" shows an error; exit code 2 is ignored on "No such file or directory"
function tellClaude(text) {
  const output = { hookSpecificOutput: { hookEventName: "Stop", additionalContext: text } };
  process.stdout.write(`${JSON.stringify(output)}\n`);
}

// Of stderr, only the first line is shown
function tellDeveloper(text) {
  process.stdout.write(`${JSON.stringify({ systemMessage: text })}\n`);
}

function runCommand(command, cwd, timeout) {
  return new Promise((resolve) => {
    const child = spawn(command, {
      cwd,
      env: { ...env, UV_LOCKED: "1" },
      shell: true,
      // A process group for killTree
      detached: !IS_WINDOWS,
      // A tool that waits for input ends at once
      stdio: ["ignore", "pipe", "pipe"],
    });
    let output = "";
    for (const stream of [child.stdout, child.stderr]) {
      stream.setEncoding("utf8");
      stream.on("data", (chunk) => (output += chunk));
    }
    let isTimedOut = false;
    const timer = setTimeout(() => {
      isTimedOut = true;
      killTree(child.pid);
    }, timeout);
    child.on("close", (status) => {
      clearTimeout(timer);
      resolve({ status, output, isTimedOut });
    });
  });
}

function killTree(pid) {
  if (IS_WINDOWS) {
    spawnSync("taskkill", ["/pid", String(pid), "/t", "/f"]);
    return;
  }
  try {
    process.kill(-pid, "SIGKILL");
  } catch (error) {
    if (error.code !== "ESRCH") throw error;
  }
}

function runGit(cwd, args, input) {
  try {
    return execFileSync("git", args, { cwd, input, encoding: "utf8", maxBuffer: Infinity, stdio: "pipe" });
  } catch {
    return undefined;
  }
}

function read(file) {
  return existsSync(file) ? readFileSync(file, "utf8") : undefined;
}

function readJson(file) {
  return JSON.parse(read(file) ?? "{}");
}

// The editor and a terminal may share a checkout
function listStateFiles(gitDir, sessionId) {
  const suffix = sessionId ? `-${String(sessionId).replace(UNSAFE_FILE_NAME_CHARS, "")}` : "";
  return Object.fromEntries(Object.entries(STATE_FILES).map(([key, name]) => [key, join(gitDir, name + suffix)]));
}

const { cwd, session_id: sessionId, background_tasks: backgroundTasks = [] } = JSON.parse(readFileSync(0, "utf8"));
// One git call: this runs after every tool use
// --git-common-dir: a session can enter a worktree in the middle of a turn
const gitPaths = runGit(cwd, ["rev-parse", "--show-toplevel", "--path-format=absolute", "--git-common-dir"]);
const [root, gitDir] = gitPaths?.trim().split("\n") ?? [];
if (gitDir) {
  const files = listStateFiles(gitDir, sessionId);
  await HANDLERS[process.argv[2]]?.({ root, gitDir, files, backgroundTasks });
}
