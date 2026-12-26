// @vitest-environment jsdom
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test, vi } from "vitest";

import { Dialog, DialogContent } from "@/shared/ui/dialog";

import { createAppointment } from "../actions";
import { AppointmentForm } from "./appointment-form";

// The real actions need a session and a database: actions.test.ts covers them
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
          appointment={null}
          date="2027-01-14"
          clients={[]}
          counts={{}}
          onDirtyChange={vi.fn<(isDirty: boolean) => void>()}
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
  });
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

test("a broken request counts as a failed save", async () => {
  vi.mocked(createAppointment).mockRejectedValue(new TypeError("Failed to fetch"));

  await saveOlia();

  expect(await screen.findByRole("alert")).toHaveTextContent("Не вдалося зберегти. Спробуй ще раз");
});
