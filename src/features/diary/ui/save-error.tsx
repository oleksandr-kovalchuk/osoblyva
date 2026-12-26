import Link from "next/link";

import type { ActionErrorCode } from "@/shared/actions/action-client";
import { FieldError } from "@/shared/ui/field";

export type Failure = { code: ActionErrorCode; verb: "зберегти" | "видалити" };

export function SaveError({ code, verb }: Failure) {
  if (code === "UNAUTHORIZED") {
    return (
      <FieldError>
        Сеанс завершено.{" "}
        <Link href="/sign-in" className="font-semibold underline underline-offset-4">
          Увійди ще раз
        </Link>
      </FieldError>
    );
  }
  return (
    <FieldError>
      {code === "NOT_FOUND" ? "Цього запису вже немає" : `Не вдалося ${verb}. Спробуй ще раз`}
    </FieldError>
  );
}
