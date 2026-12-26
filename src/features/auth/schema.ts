import * as z from "zod/mini";

import { MAX_PASSWORD_LENGTH, MIN_PASSWORD_LENGTH } from "@/shared/auth/password-rules";

const email = z.string().check(z.trim(), z.email("Введи пошту, наприклад olia@example.com"));
const currentPassword = z.string().check(z.minLength(1, "Введи пароль"));

export const signInSchema = z.object({ email, password: currentPassword });

export const signUpSchema = z.object({
  email,
  password: z
    .string()
    .check(
      z.minLength(MIN_PASSWORD_LENGTH, `Потрібно щонайменше ${MIN_PASSWORD_LENGTH} символів`),
      z.maxLength(MAX_PASSWORD_LENGTH, `Потрібно не більше ніж ${MAX_PASSWORD_LENGTH} символів`),
    ),
});

export const deleteAccountSchema = z.object({ password: currentPassword });
