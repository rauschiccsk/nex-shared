import { useT } from "./i18n";
import { THEMES, themeOf, type ThemeId } from "./themes";

export interface ThemePickerProps {
  /** The person's theme now (a word the server kept; an unknown one reads as „Základná“). */
  theme: string | null | undefined;
  /** The person chose another theme. */
  onChange: (theme: ThemeId) => void;
  disabled?: boolean;
  /** `compact` for the top bar beside the light/dark switch; the full width of a form field otherwise. */
  compact?: boolean;
}

/**
 * v0.47.0 (DEV-642) — the choice of a colour theme. In the top bar beside `ThemeToggle` (the Director: „pridaj aby
 * okrem v Nastaveniach bolo možné vybrať theme aj vedľa režimu hore - miesto tam je“) and in Moje konto; both show and
 * change the same choice, which the app keeps with the person.
 */
export function ThemePicker({ theme, onChange, disabled = false, compact = false }: ThemePickerProps) {
  const t = useT();
  return (
    <select
      aria-label={t("theme.label")}
      title={compact ? t("theme.label") : undefined}
      value={themeOf(theme)}
      disabled={disabled}
      onChange={(e) => onChange(themeOf(e.target.value))}
      className={`rounded border border-[var(--color-border-default)] bg-[var(--color-surface)] text-[var(--color-text-primary)] disabled:opacity-40 ${
        compact ? "px-2 py-1 text-xs" : "w-full max-w-xs px-3 py-1.5 text-sm"
      }`}
    >
      {THEMES.map((option) => (
        <option key={option.id} value={option.id}>
          {t(option.label)}
        </option>
      ))}
    </select>
  );
}
