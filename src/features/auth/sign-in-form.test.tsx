// @vitest-environment jsdom
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, expect, test, vi } from "vitest";

import { SignInForm } from "./sign-in-form";

// Hoisted: the auth client keeps the `fetch` it finds when it is imported
const fetchMock = vi.hoisted(() => {
  const mock = vi.fn<typeof fetch>();
  vi.stubGlobal("fetch", mock);
  return mock;
});

beforeEach(() => {
  fetchMock.mockReset();
});

async function submit(email: string, password: string) {
  const browser = userEvent.setup();
  render(<SignInForm />);
  if (email) await browser.type(screen.getByLabelText("Пошта"), email);
  if (password) await browser.type(screen.getByLabelText("Пароль"), password);
  await browser.click(screen.getByRole("button", { name: "Увійти" }));
}

test("empty fields show their errors and send nothing", async () => {
  await submit("", "");

  expect(await screen.findByText("Введи пошту, наприклад olia@example.com")).toBeInTheDocument();
  expect(screen.getByLabelText("Пошта")).toHaveAccessibleDescription(/Введи пошту/);
  expect(screen.getByLabelText("Пароль")).toHaveAccessibleDescription("Введи пароль");
  expect(fetchMock).not.toHaveBeenCalled();
});

test.each([
  ["a wrong password", 401, "INVALID_EMAIL_OR_PASSWORD", "Пошта або пароль не підходять"],
  ["too many attempts", 429, undefined, "Забагато спроб. Зачекай хвилину"],
  ["a server error", 500, undefined, "Щось пішло не так. Спробуй ще раз"],
])("%s has its own text", async (_case, status, code, text) => {
  fetchMock.mockResolvedValue(Response.json({ code }, { status }));

  await submit("olia@example.com", "Volosh-ka-2027");

  expect(await screen.findByRole("alert")).toHaveTextContent(text);
  expect(screen.getByLabelText("Пошта")).toHaveValue("olia@example.com");
});

test.each([
  ["60", "Забагато спроб. Зачекай хвилину"],
  ["61", "Забагато спроб. Спробуй за 2 хв"],
  ["3600", "Забагато спроб. Спробуй за 60 хв"],
])("after too many attempts it says how long %s seconds are", async (seconds, text) => {
  fetchMock.mockResolvedValue(
    Response.json({}, { status: 429, headers: { "X-Retry-After": seconds } }),
  );

  await submit("olia@example.com", "Volosh-ka-2027");

  expect(await screen.findByRole("alert")).toHaveTextContent(text);
});

test("a lost connection has its own text", async () => {
  fetchMock.mockRejectedValue(new TypeError("Failed to fetch"));

  await submit("olia@example.com", "Volosh-ka-2027");

  expect(await screen.findByRole("alert")).toHaveTextContent(
    "Немає зв'язку. Перевір інтернет і спробуй ще раз",
  );
});

test("the password can be shown", async () => {
  render(<SignInForm />);
  expect(screen.getByLabelText("Пароль")).toHaveAttribute("type", "password");

  await userEvent.click(screen.getByRole("button", { name: "Показати пароль" }));

  expect(screen.getByLabelText("Пароль")).toHaveAttribute("type", "text");
});
