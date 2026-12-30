// DEV-1280 — the confirmation in a table row (Používatelia: „Naozaj vymazať?“, Relácie: „Zrušiť reláciu?“): a question,
// the confirming button red by the theme and the other one secondary — the library's buttons, so a deletion in the
// Settings looks like a deletion anywhere else. 28.12.2026 NEX Manager's dialog of deleting a module had the library's
// red „Vymazať“, the Users panel a small see-through „Áno“ with red text of its own, and the card of the test in UAT
// failed at three customers.
import type { ReactNode } from "react";

import { Button } from "./Button";
import { useT } from "./i18n";

export interface ConfirmInlineProps {
  /** What is being confirmed, e.g. „Naozaj vymazať?“. */
  question: ReactNode;
  /** The confirming button — red, e.g. „Vymazať“. */
  confirmLabel: ReactNode;
  /** The button that keeps things as they are, e.g. „Zrušiť“. */
  cancelLabel: ReactNode;
  onConfirm: () => void;
  onCancel: () => void;
  /** The answer is on its way: both buttons wait and say why. */
  busy?: boolean;
}

export function ConfirmInline({ question, confirmLabel, cancelLabel, onConfirm, onCancel, busy = false }: ConfirmInlineProps) {
  const t = useT();
  const why = busy ? t("common.working") : undefined;
  return (
    <div className="flex items-center justify-end gap-2 text-xs">
      <span className="text-[var(--color-text-secondary)]">{question}</span>
      <Button variant="danger" size="sm" onClick={onConfirm} disabled={busy} title={why}>
        {confirmLabel}
      </Button>
      <Button variant="secondary" size="sm" onClick={onCancel} disabled={busy} title={why}>
        {cancelLabel}
      </Button>
    </div>
  );
}
