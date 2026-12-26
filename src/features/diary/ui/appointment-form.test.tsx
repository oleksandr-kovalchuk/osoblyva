// @vitest-environment jsdom
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test, vi } from "vitest";

import { Dialog, DialogContent } from "@/shared/ui/dialog";

import { createAppointment } from "../actions";
import { AppointmentForm } from "./appointment-form";

// Covered by actions.test.ts
vi.mock("../actions", () => ({
  createAppointment: vi.fn<() => Promise<unknown>>(),
  updateAppointment: vi.fn<() => Promise<unknown>>(),
  deleteAppointment: vi.fn<() => Promise<unknown>>(),
}));

async function saveOlia() {
  const onDone = vi.fn<() => void>();
  const browser = userEvent.setup();
  render(
    <Dialog open>
      <DialogContent>
        <AppointmentForm
          isShown
          appointment={null}
          date="2027-01-14"
          clients={[]}
          counts={{}}
          onStatusChange={vi.fn<(status: string) => void>()}
          onDone={onDone}
        />
      </DialogContent>
    </Dialog>,
  );
  await browser.type(screen.getByLabelText("Час"), "930");
  await browser.type(screen.getByLabelText("Ім'я"), "Оля");
  await browser.click(screen.getByRole("button", { name: "Записати" }));
  return onDone;
}

test("sends what was typed and reports the saved date", async () => {
  vi.mocked(createAppointment).mockImplementation(async (values) => ({
    data: { appointment: { ...values, id: "1", phone: null, note: null } },
  }));

  const onDone = await saveOlia();

  await vi.waitFor(() => expect(onDone).toHaveBeenCalledWith("2027-01-14"));
  expect(createAppointment).toHaveBeenLastCalledWith({
    date: "2027-01-14",
    time: "09:30",
    clientName: "Оля",
    phone: "",
    note: "",
    requestId: expect.any(String),
  });
});

test("a second try sends the same request id, so the server can tell a repeat", async () => {
  vi.mocked(createAppointment).mockReset().mockRejectedValue(new TypeError("Failed to fetch"));

  await saveOlia();
  await screen.findByRole("alert");
  await userEvent.click(screen.getByRole("button", { name: "Записати" }));

  await vi.waitFor(() => expect(createAppointment).toHaveBeenCalledTimes(2));
  const [first, second] = vi.mocked(createAppointment).mock.calls;
  expect(first?.[0].requestId).toEqual(expect.any(String));
  expect(second?.[0].requestId).toBe(first?.[0].requestId);
});

test.each([
  ["UNAUTHORIZED", "Сеанс завершено. Увійди ще раз"],
  ["NOT_FOUND", "Цього запису вже немає"],
  ["UNKNOWN", "Не вдалося зберегти. Спробуй ще раз"],
] as const)("%s has its own text and keeps the form", async (serverError, text) => {
  vi.mocked(createAppointment).mockResolvedValue({ serverError });

  const onDone = await saveOlia();

  expect(await screen.findByRole("alert")).toHaveTextContent(text);
  expect(screen.getByLabelText("Ім'я")).toHaveValue("Оля");
  expect(onDone).not.toHaveBeenCalled();
});

test("an error from the server is shown under its field", async () => {
  vi.mocked(createAppointment).mockResolvedValue({
    validationErrors: {
      formErrors: [],
      fieldErrors: { date: ["Вибери день"], phone: ["До 30 символів"] },
    },
  });

  const onDone = await saveOlia();

  await vi.waitFor(() =>
    expect(screen.getByLabelText("Телефон, якщо потрібно")).toHaveAccessibleDescription(
      "До 30 символів",
    ),
  );
  expect(screen.getByRole("group", { name: "День" })).toHaveAccessibleDescription("Вибери день");
  expect(screen.queryByText(/Не вдалося зберегти/)).not.toBeInTheDocument();
  expect(onDone).not.toHaveBeenCalled();
});

test("a broken request counts as a failed save", async () => {
  vi.mocked(createAppointment).mockRejectedValue(new TypeError("Failed to fetch"));

  await saveOlia();

  expect(await screen.findByRole("alert")).toHaveTextContent("Не вдалося зберегти. Спробуй ще раз");
});
