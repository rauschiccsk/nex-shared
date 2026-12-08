import type { InputHTMLAttributes } from "react";

import { fieldWidthClass, inputWidth, type FieldWidth } from "./fieldWidth";

export interface InputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "width"> {
  /** Mark the field invalid → red border + `aria-invalid`. */
  invalid?: boolean;
  /** How wide the field is (DEV-518) — by default by its type: a time narrow, a date or a number a little wider, an
   *  ordinary field up to a reasonable column; `full` for a long text. A width in `className` wins. */
  width?: FieldWidth;
}

// Tailwind utility composition (like Button.tsx) — the canonical NEX field style.
// Border color is a separate token so `invalid` overrides it cleanly (no class-order
// conflict with a base border color).
const BASE =
  "bg-[var(--color-surface)] border rounded-lg px-3 py-2 text-sm text-[var(--color-text-primary)] focus:outline-none focus:border-[var(--color-accent-focus)]";

export function Input({ invalid, width, className = "", ...rest }: InputProps) {
  const border = invalid ? "border-[var(--color-status-error)]" : "border-[var(--color-border-default)]";
  const sized = fieldWidthClass(className, inputWidth(rest.type, width));
  return (
    <input
      className={`${BASE} ${sized} ${border} ${className}`.replace(/\s+/g, " ").trim()}
      aria-invalid={invalid || undefined}
      {...rest}
    />
  );
}
