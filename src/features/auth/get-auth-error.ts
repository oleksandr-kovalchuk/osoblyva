type AuthResponse = { error: { status: number; code?: string | undefined } | null };
type RequestOptions = { onError: (context: { response: Response }) => void };

/** "root" is the whole form. */
type AuthError = { field: "root" | "password"; message: string };

const MINUTE_SECONDS = 60;

const KNOWN_ERRORS: Partial<Record<string, AuthError>> = {
  INVALID_EMAIL_OR_PASSWORD: { field: "root", message: "Пошта або пароль не підходять" },
  INVALID_PASSWORD: { field: "password", message: "Пароль не підходить" },
};

function toFormError(message: string): AuthError {
  return { field: "root", message };
}

function describeLimit(retryAfterSeconds: number): string {
  if (retryAfterSeconds <= MINUTE_SECONDS) return "Забагато спроб. Зачекай хвилину";
  return `Забагато спроб. Спробуй за ${Math.ceil(retryAfterSeconds / MINUTE_SECONDS)} хв`;
}

export async function getAuthError(
  send: (options: RequestOptions) => Promise<AuthResponse>,
): Promise<AuthError | null> {
  let retryAfterSeconds = 0;
  try {
    const { error } = await send({
      onError: ({ response }) => {
        retryAfterSeconds = Number(response.headers.get("x-retry-after"));
      },
    });
    if (!error) return null;
    if (error.status === 429) return toFormError(describeLimit(retryAfterSeconds));
    return KNOWN_ERRORS[error.code ?? ""] ?? toFormError("Щось пішло не так. Спробуй ще раз");
  } catch {
    // Only a failed request throws
    return toFormError("Немає зв'язку. Перевір інтернет і спробуй ще раз");
  }
}
