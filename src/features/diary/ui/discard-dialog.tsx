import { useRef } from "react";

import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogTitle,
} from "@/shared/ui/alert-dialog";
import { Button } from "@/shared/ui/button";

type DiscardDialogProps = {
  isOpen: boolean;
  /** Closing doesn't stop a save that is under way. */
  isSaving: boolean;
  onDiscard: () => void;
  onContinue: () => void;
};

export function DiscardDialog({ isOpen, isSaving, onDiscard, onContinue }: DiscardDialogProps) {
  const continueButton = useRef<HTMLButtonElement>(null);

  return (
    <AlertDialog open={isOpen} onOpenChange={(open) => !open && onContinue()}>
      <AlertDialogContent initialFocus={continueButton} className="gap-5 p-6">
        <AlertDialogTitle className="text-lg font-bold">
          {isSaving ? "Зміни ще зберігаються. Закрити?" : "Закрити без збереження?"}
        </AlertDialogTitle>
        <div className="grid grid-cols-2 gap-2">
          <Button variant="outline" onClick={onDiscard}>
            Закрити
          </Button>
          <AlertDialogCancel ref={continueButton} variant="default">
            Продовжити
          </AlertDialogCancel>
        </div>
      </AlertDialogContent>
    </AlertDialog>
  );
}
