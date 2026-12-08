import type { ReactNode, SelectHTMLAttributes } from "react";

import { fieldWidthClass, type FieldWidth } from "./fieldWidth";

export interface SelectProps extends Omit<SelectHTMLAttributes<HTMLSelectElement>, "width"> {
  /** Mark the field invalid → red border + `aria-invalid`. */
  invalid?: boolean;
  /** How wide the select is (DEV-518) — by default as wide as its options, up to a reasonable column. A width in
   *  `className` wins. */
  width?: FieldWidth;
  /** `<option>` children. */
  children?: ReactNode;
}

// Same field styling as <Input> (the NEX form pattern), native <select>.
const BASE =
  "bg-[var(--color-surface)] border rounded-lg px-3 py-2 text-sm text-[var(--color-text-primary)] focus:outline-none focus:border-[var(--color-accent-focus)]";

export function Select({ invalid, width = "auto", className = "", children, ...rest }: SelectProps) {
  const border = invalid ? "border-[var(--color-status-error)]" : "border-[var(--color-border-default)]";
  const sized = fieldWidthClass(className, width);
  return (
    <select
      className={`${BASE} ${sized} ${border} ${className}`.replace(/\s+/g, " ").trim()}
      aria-invalid={invalid || undefined}
      {...rest}
    >
      {children}
    </select>
  );
}
