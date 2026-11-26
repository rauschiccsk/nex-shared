// DEV-518 — how wide a form field is: as wide as what goes into it. 26.11.2026 the first setup of NEX HelpDesk showed
// the time „08:00“ stretched over the whole screen (Input and Select were always `w-full`). The Director: „Chcel by som
// aby dlžka editorov bolo rozumne prispôsobené k údajom, čo zadávam.“

/** `xs` a time, `sm` a date, a number or a phone, `md` a short text, `lg` an ordinary field, `full` a long text,
 *  `auto` as wide as its content (a select's options). */
export type FieldWidth = "xs" | "sm" | "md" | "lg" | "full" | "auto";

const CLASSES: Record<FieldWidth, string> = {
  xs: "w-28",
  sm: "w-40",
  md: "w-full max-w-xs",
  lg: "w-full max-w-md",
  full: "w-full",
  // A select never shrinks below its longest option, and in a table cell only a width in per cent lets it shrink —
  // on a phone it fills its place, from a tablet up it is as wide as its options.
  auto: "w-full sm:w-auto sm:max-w-md",
};

/** The width an input of this type gets when the app names none. */
const BY_TYPE: Record<string, FieldWidth> = {
  time: "xs",
  color: "xs",
  date: "sm",
  month: "sm",
  week: "sm",
  number: "sm",
  tel: "sm",
  "datetime-local": "md",
};

/** A width the app gives in its own classes wins, also one for a larger screen only (`sm:w-64`): the kit then adds
 *  none. */
const OWN_WIDTH = /(^|\s)([a-z0-9-]+:)*(min-|max-)?w-/;

export function fieldWidthClass(className: string, width: FieldWidth): string {
  return OWN_WIDTH.test(className) ? "" : CLASSES[width];
}

export function inputWidth(type: string | undefined, width: FieldWidth | undefined): FieldWidth {
  return width ?? BY_TYPE[type ?? ""] ?? "lg";
}
