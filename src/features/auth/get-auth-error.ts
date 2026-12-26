type AuthResponse = { error: { status: number; code?: string | undefined } | null };

const ERROR_TEXTS: Record<string, string> = {
  INVALID_EMAIL_OR_PASSWORD: "Пошта або пароль не підходять",
  INVALID_PASSWORD: "Пароль не підходить",
};

/** Waits for an auth request; returns the text of its error, or null when it succeeded. */
export async function getAuthError(request: Promise<AuthResponse>): Promise<string | null> {
  try {
    const { error } = await request;
    if (!error) return null;
    if (error.status === 429) return "Забагато спроб. Зачекай хвилину";
    return ERROR_TEXTS[error.code ?? ""] ?? "Щось пішло не так. Спробуй ще раз";
  } catch {
    // The request itself failed: the server always answers with a response
    return "Немає зв'язку. Перевір інтернет і спробуй ще раз";
  }
}
