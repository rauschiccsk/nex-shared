import type { ButtonHTMLAttributes } from "react";

import { useT } from "./i18n";

// DEV-641 — edit and delete at the end of a table row, the same in every ICC app. The Director, 05.12.2026, at the
// Moduly screen of NEX Manager 1.9.0 drawn with text links: „úpravy a mazanie vždy dávame ako malé ikony. Chcem mať
// jednotný dizajn, preto všade chcem mať rovnako - pozri … ako sme to riešili pri používateľov.“ These are the pencil
// and the bin of Používatelia (UsersPanel draws its rows with them too); any other action of a row stays a short text.

export interface RowActionProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "children" | "type"> {
  /** The action's name — on hover and for a screen reader. Defaults to „Upraviť“ / „Vymazať“ in the app's language;
   *  an app may say more („Vymazať modul“). */
  label?: string;
}

const BASE = "text-[var(--color-text-muted)] transition-colors disabled:cursor-not-allowed disabled:opacity-50";

const PENCIL =
  "M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z";
const BIN =
  "M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16";

function RowAction({ label, path, hover, title, className = "", ...rest }: RowActionProps & { label: string; path: string; hover: string }) {
  return (
    <button
      type="button"
      title={title ?? label}
      aria-label={label}
      className={`${BASE} ${hover} ${className}`.trim()}
      {...rest}
    >
      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={path} />
      </svg>
    </button>
  );
}

/** Edit a row — the pencil. */
export function RowEditButton({ label, ...rest }: RowActionProps) {
  const t = useT();
  return (
    <RowAction
      label={label ?? t("common.edit")}
      path={PENCIL}
      hover="hover:text-[var(--color-text-primary)]"
      {...rest}
    />
  );
}

/** Delete a row — the bin, red on hover. A refused delete stays drawn, `disabled` with its reason in `title`. */
export function RowDeleteButton({ label, ...rest }: RowActionProps) {
  const t = useT();
  return (
    <RowAction
      label={label ?? t("common.delete")}
      path={BIN}
      hover="hover:text-[var(--color-status-error)]"
      {...rest}
    />
  );
}
