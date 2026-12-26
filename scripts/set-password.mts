import { stdin, stdout } from "node:process";
import { createInterface } from "node:readline/promises";
import { Writable } from "node:stream";

import { MIN_PASSWORD_LENGTH } from "@/shared/auth/password-rules";
import { replacePassword } from "@/shared/auth/replace-password";

let isMuted = false;
// Shows the questions, but not what is typed as a password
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

async function run(): Promise<string> {
  const email = await prompt.question("Пошта майстра: ");
  const password = await askHidden("Новий пароль: ");
  if (password.length < MIN_PASSWORD_LENGTH) {
    return `Пароль закороткий: потрібно щонайменше ${MIN_PASSWORD_LENGTH} символів. Нічого не змінено.`;
  }
  if ((await askHidden("Ще раз: ")) !== password) return "Паролі різні. Нічого не змінено.";
  const result = await replacePassword(email, password);
  return result === "replaced"
    ? "Готово. Майстер має увійти з новим паролем на всіх пристроях."
    : "Такої пошти немає. Нічого не змінено.";
}

console.log(await run());
process.exit();
