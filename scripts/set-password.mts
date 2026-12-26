import { stdin, stdout } from "node:process";
import { createInterface } from "node:readline/promises";
import { Writable } from "node:stream";
import { parseArgs } from "node:util";

import { MIN_PASSWORD_LENGTH } from "@/shared/auth/password-rules";
import { checkDatabaseAddress } from "@/shared/db/check-database-address";
import { describeError } from "@/shared/describe-error";

const CONFIRMATION = "так";

const { values: flags } = parseArgs({
  options: { production: { type: "boolean", default: false } },
});

let isMuted = false;
// Shows the questions, but not what is typed as a secret
const output = new Writable({
  write(chunk: Buffer, _encoding, done) {
    if (!isMuted) stdout.write(chunk);
    done();
  },
});
const prompt = createInterface({ input: stdin, output, terminal: stdin.isTTY });

async function askHidden(question: string): Promise<string> {
  stdout.write(question);
  isMuted = true;
  const answer = await prompt.question("");
  isMuted = false;
  stdout.write("\n");
  return answer;
}

/** Returns what is wrong with the chosen database, or null. */
async function chooseDatabase(): Promise<string | null> {
  if (!flags.production) {
    const { env } = await import("@/env");
    return checkDatabaseAddress(env.DATABASE_URL, false);
  }
  console.log("Це СПРАВЖНЯ база з даними майстрів.");
  // Asked for each time, so that it stays neither in a file nor in the shell's history
  const address = (await askHidden("Адреса бази з Neon (не показується): ")).trim();
  // oxlint-disable-next-line node/no-process-env -- the env module finds it when it's imported later
  process.env.DATABASE_URL = address;
  return checkDatabaseAddress(address, true);
}

async function run(): Promise<string> {
  const problem = await chooseDatabase();
  if (problem) return `${problem} Нічого не змінено.`;

  const email = await prompt.question("Пошта майстра: ");
  const password = await askHidden("Новий пароль: ");
  if (password.length < MIN_PASSWORD_LENGTH) {
    return `Пароль закороткий: потрібно щонайменше ${MIN_PASSWORD_LENGTH} символів. Нічого не змінено.`;
  }
  if ((await askHidden("Ще раз: ")) !== password) return "Паролі різні. Нічого не змінено.";
  if (flags.production) {
    const answer = await prompt.question(
      `Замінити пароль у СПРАВЖНІЙ базі? Напиши «${CONFIRMATION}»: `,
    );
    if (answer.trim().toLowerCase() !== CONFIRMATION) return "Скасовано. Нічого не змінено.";
  }

  // Not at the top: importing it connects to the chosen database
  const { replacePassword } = await import("@/shared/auth/replace-password");
  const result = await replacePassword(email, password);
  return result === "replaced"
    ? "Готово. Майстер має увійти з новим паролем на всіх пристроях."
    : "Такої пошти немає. Нічого не змінено.";
}

try {
  console.log(await run());
} catch (error) {
  // Without the error itself, which holds the master's email
  const { error: name, code } = describeError(error);
  const reason = typeof code === "string" ? code : name;
  console.error(`Не вийшло (${reason}). Перевір адресу бази та інтернет.`);
  process.exitCode = 1;
}
process.exit();
