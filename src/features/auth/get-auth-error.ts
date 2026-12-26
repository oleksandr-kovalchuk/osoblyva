type AuthResponse = { error: { status: number; code?: string | undefined } | null };
type RequestOptions = { onError: (context: { response: Response }) => void };

const MINUTE_SECONDS = 60;

const ERROR_TEXTS: Record<string, string> = {
  INVALID_EMAIL_OR_PASSWORD: "Пошта або пароль не підходять",
  INVALID_PASSWORD: "Пароль не підходить",
};

function describeLimit(retryAfterSeconds: number): string {
  if (retryAfterSeconds <= MINUTE_SECONDS) return "Забагато спроб. Зачекай хвилину";
  return `Забагато спроб. Спробуй за ${Math.ceil(retryAfterSeconds / MINUTE_SECONDS)} хв`;
}

/** Sends an auth request; returns the text of its error, or null when it succeeded. */
export async function getAuthError(
  send: (options: RequestOptions) => Promise<AuthResponse>,
): Promise<string | null> {
  let retryAfterSeconds = 0;
  try {
    const { error } = await send({
      onError: ({ response }) => {
        retryAfterSeconds = Number(response.headers.get("x-retry-after"));
      },
    });
    if (!error) return null;
    if (error.status === 429) return describeLimit(retryAfterSeconds);
    return ERROR_TEXTS[error.code ?? ""] ?? "Щось пішло не так. Спробуй ще раз";
  } catch {
    // The request itself failed: the server always answers with a response
    return "Немає зв'язку. Перевір інтернет і спробуй ще раз";
  }
}
