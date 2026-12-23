/**
 * DateInput — a date a person types or picks from the calendar, always shown as dd.mm.yyyy (DEV-860).
 *
 * The apps drew dates with the browser's own field (`type="date"`), whose form is the browser's language, not the
 * app's: „07. 12. 2026“ in a Slovak browser, „12/07/2026“ (month first) in an English one. In NEX Inbox 2.3.0 such a
 * field stood under a sentence that wrote „07.12.2026“. This field is the library's text field: it shows and takes
 * dd.mm.yyyy in every language, and the button at its end opens the browser's calendar to pick a day.
 *
 * The app gets the date as yyyy-mm-dd, as from the browser's field, "" for an emptied field — and null while the field
 * holds what is not a date (half typed, no such day, before `min`, after `max`). The text stays in the field with the
 * reason under it; the app must not save null — SaveBar's `invalid` greys Uložiť with the reason, and Zrušiť (the
 * saved value back in `value`) puts the saved date back into the field. A form around the field does not submit either.
 * 23.12.2026, the UAT of NEX Inbox 2.3.1: the field of 0.54.0 kept what is not a date to itself, so Zrušiť stayed grey
 * and Uložiť would have saved the date typed before.
 */

import { useEffect, useId, useRef, useState, type FocusEvent } from "react";

import { fieldWidthClass, type FieldWidth } from "./fieldWidth";
import { useT } from "./i18n";
import { Input, type InputProps } from "./Input";

/** Why a typed text is not taken: not a date's form, no such day, before `min`, after `max`. */
export type DateProblem = "form" | "day" | "early" | "late";

export type DateRead = { iso: string; problem: null } | { iso: null; problem: DateProblem };

export interface DateInputProps
  extends Omit<InputProps, "type" | "value" | "defaultValue" | "onChange" | "min" | "max" | "width"> {
  /** The date as yyyy-mm-dd; "" for none; null while the field holds what is not a date (what `onChange` gave). */
  value: string | null;
  /** A real date as yyyy-mm-dd, "" when the field is emptied, null while it holds what is not a date — never the text. */
  onChange: (value: string | null) => void;
  /** The earliest and the latest date the field takes, as yyyy-mm-dd. */
  min?: string;
  max?: string;
  /** How wide the field is; a date's width by default. A width in `className` wins. */
  width?: FieldWidth;
}

const ISO = /^(\d{4})-(\d{2})-(\d{2})$/;
/** Day, month and a four-digit year, divided by a dot, a comma, a slash, a dash or spaces — or eight digits. */
const DIVIDED = /^(\d{1,2})\s*[.,/-]\s*(\d{1,2})\s*[.,/-]\s*(\d{4})\.?$/;
const DIGITS = /^(\d{2})(\d{2})(\d{4})$/;
const CALENDAR =
  "M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 012.25-2.25h13.5A2.25 2.25 0 0121 7.5v11.25m-18 0A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75m-18 0v-7.5A2.25 2.25 0 015.25 9h13.5A2.25 2.25 0 0121 11.25v7.5";

/** A date as yyyy-mm-dd the way the field shows it — dd.mm.yyyy; "" for none or for what is not such a date. */
export function formatDateInput(iso: string | null | undefined): string {
  const m = ISO.exec(iso ?? "");
  return m ? `${m[3]}.${m[2]}.${m[1]}` : "";
}

/** What a person typed, read as a date between `min` and `max` (yyyy-mm-dd). An empty text is no date (""). */
export function parseDateInput(text: string, min?: string, max?: string): DateRead {
  const typed = text.trim();
  if (!typed) return { iso: "", problem: null };
  const m = DIVIDED.exec(typed) ?? DIGITS.exec(typed);
  if (!m) return { iso: null, problem: "form" };
  const [day, month, year] = [Number(m[1]), Number(m[2]), Number(m[3])];
  // A day the month does not have (31.02., 00.12.) or a month that is none (00, 13) runs over into another month.
  if (new Date(Date.UTC(year, month - 1, day)).getUTCMonth() !== month - 1) {
    return { iso: null, problem: "day" };
  }
  const iso = `${m[3]}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
  if (min && iso < min) return { iso: null, problem: "early" };
  if (max && iso > max) return { iso: null, problem: "late" };
  return { iso, problem: null };
}

export function DateInput({
  value,
  onChange,
  min,
  max,
  width,
  className = "",
  invalid,
  disabled,
  onBlur,
  ...rest
}: DateInputProps) {
  const t = useT();
  const reasonId = useId();
  const box = useRef<HTMLSpanElement>(null);
  const picker = useRef<HTMLInputElement>(null);
  const [text, setText] = useState(() => formatDateInput(value));
  const [problem, setProblem] = useState<DateProblem | null>(null);
  const reason = problem ? t(`dateInput.${problem}`, { min: formatDateInput(min), max: formatDateInput(max) }) : "";

  // The app (or the calendar) changed the date: the field shows it — unless what is typed already means that date.
  useEffect(() => {
    if (parseDateInput(text, min, max).iso !== value) {
      setText(formatDateInput(value));
      setProblem(null);
    }
    // Only a new value from outside re-draws the field; typing keeps what the person wrote.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value]);

  // A form does not submit while the field holds what is not a date; the browser names the reason.
  useEffect(() => {
    box.current?.querySelector("input")?.setCustomValidity(reason);
  }, [reason]);

  const type = (next: string) => {
    setText(next);
    const read = parseDateInput(next, min, max);
    if (read.problem === null) setProblem(null);
    // What is not a date reaches the app as null — it greys Uložiť and lets Zrušiť put the saved date back.
    if (read.iso !== value) onChange(read.iso);
  };

  const leave = (event: FocusEvent<HTMLInputElement>) => {
    const read = parseDateInput(text, min, max);
    if (read.problem === null) setText(formatDateInput(read.iso));
    else setProblem(read.problem);
    onBlur?.(event);
  };

  const pick = () => {
    try {
      picker.current?.showPicker();
    } catch {
      picker.current?.focus();
    }
  };

  const sized = fieldWidthClass(className, width ?? "sm");
  return (
    <span className={`inline-block align-top ${sized} ${className}`.replace(/\s+/g, " ").trim()}>
      <span ref={box} className="relative block">
        <Input
          {...rest}
          type="text"
          inputMode="decimal"
          autoComplete="off"
          placeholder={rest.placeholder ?? t("dateInput.placeholder")}
          value={text}
          onChange={(event) => type(event.target.value)}
          onBlur={leave}
          disabled={disabled}
          invalid={invalid || problem !== null}
          aria-describedby={problem ? reasonId : rest["aria-describedby"]}
          className="w-full pr-9"
        />
        <button
          type="button"
          disabled={disabled}
          aria-label={t("dateInput.pick")}
          title={t("dateInput.pick")}
          onClick={pick}
          className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-1 text-[var(--color-text-muted)] enabled:hover:text-[var(--color-text-primary)] disabled:opacity-40 disabled:cursor-not-allowed"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={1.8} viewBox="0 0 24 24" aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" d={CALENDAR} />
          </svg>
        </button>
        <input
          ref={picker}
          type="date"
          tabIndex={-1}
          aria-hidden="true"
          value={value ?? ""}
          min={min}
          max={max}
          disabled={disabled}
          onChange={(event) => onChange(event.target.value)}
          className="pointer-events-none absolute bottom-0 right-0 h-px w-px opacity-0"
        />
      </span>
      {problem && (
        <span id={reasonId} role="alert" className="mt-1 block text-xs text-[var(--color-status-error)]">
          {reason}
        </span>
      )}
    </span>
  );
}
