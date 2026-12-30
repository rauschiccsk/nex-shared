// DEV-520 — the row under every form: Zrušiť and Uložiť, both active only when something changed; never „Uložené“ by
// the button — that is said at the top right (`announceSaved`). 26.11.2026 NEX HelpDesk showed „Uložené.“ by the button
// after a change that was not saved; the Director: „…tlačidlo uložiť je aktívny len vtedy ak sa niečo zmenilo vo
// formulári. … namiesto toho má byť tlačidlo zrušiť, ktorý zavrie formulár bez uloženia údajov.“
import type { ReactNode } from "react";

import { Button } from "./Button";
import { useT } from "./i18n";

export interface SaveBarProps {
  /** Something in the form differs from what is saved (`hasChanges(saved, draft)`). */
  dirty: boolean;
  /** The save is on its way — both buttons wait. */
  saving?: boolean;
  /**
   * A field holds what is not a valid value (DateInput gives null): Uložiť is greyed and says why, Zrušiť stays active.
   * DEV-860 — 23.12.2026 NEX Inbox 2.3.1 had Uložiť active under a date field that showed „Taký deň v kalendári nie je.“
   */
  invalid?: boolean;
  onSave: () => void;
  /** Zrušiť: drop the changes, the form shows what is saved again — in a dialog, close it. */
  onCancel: () => void;
  /** A form in a dialog: Zrušiť closes it, so it is active also with no change. */
  inDialog?: boolean;
  /** The server's refusal, shown before the buttons. */
  error?: ReactNode;
  /** Another label for the primary button, e.g. „Vytvoriť“. */
  saveLabel?: ReactNode;
  className?: string;
}

export function SaveBar({
  dirty,
  saving = false,
  invalid = false,
  onSave,
  onCancel,
  inDialog = false,
  error,
  saveLabel,
  className = "",
}: SaveBarProps) {
  const t = useT();
  return (
    <div className={`mt-4 flex flex-wrap items-center justify-end gap-3 ${className}`.trim()}>
      {error ? <div className="text-sm text-[var(--color-state-error-fg)]">{error}</div> : null}
      <Button
        variant="secondary"
        onClick={onCancel}
        disabled={saving || (!dirty && !inDialog)}
        title={saving ? t("common.saving") : !dirty && !inDialog ? t("saveBar.unchanged") : undefined}
      >
        {t("common.cancel")}
      </Button>
      <Button
        onClick={onSave}
        disabled={saving || !dirty || invalid}
        title={saving ? undefined : !dirty ? t("saveBar.unchanged") : invalid ? t("saveBar.invalid") : undefined}
      >
        {saving ? t("common.saving") : (saveLabel ?? t("common.save"))}
      </Button>
    </div>
  );
}
