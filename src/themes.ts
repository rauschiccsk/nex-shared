/**
 * v0.47.0 (DEV-642) — the colour themes an app offers beside light and dark.
 *
 * The Director, 06.12.2026, next to a screenshot of Claude Code: „Prvý chcel by som mať aj v kokpite ale aj v našich
 * aplikáciach toršku živšie farby, dajú totiž prehľadnešiu obrazzovku … Avšak nechcem zahodiť túto farebnú kombináciu
 * čo máme, len by som chcel pridať ako ďaľšie nastavenie (theme).“ and „Tých theme časom budeme mať viac. Chcel by som,
 * aby "tmavé" a "svetlé" zostali tak ako sú, a aby bolo možné potom upresniť themu.“
 *
 * Light or dark stays the mode (the `dark` class, `ThemeToggle`); a theme is the set of colours on top of it, said by
 * `data-theme` on `<html>`, each with a light and a dark form in `tokens.css`. „Základná“ is the colours as they were —
 * the default, so whoever chooses nothing sees nothing change. A new theme is one block of colours in `tokens.css` and
 * one entry here; every app offers it then without a change of its screens. The server keeps the person's choice as a
 * word; a word this list does not know reads as „Základná“.
 */

export interface ThemeOption {
  readonly id: string;
  /** The key of its name in the catalogs. */
  readonly label: string;
}

export const THEMES = [
  { id: "zakladna", label: "theme.zakladna" },
  { id: "ziva", label: "theme.ziva" },
] as const satisfies readonly ThemeOption[];

export type ThemeId = (typeof THEMES)[number]["id"];

export const DEFAULT_THEME: ThemeId = "zakladna";

/** The theme a stored word means: one of `THEMES`, else „Základná“ (none chosen, or one this version does not know). */
export function themeOf(id: string | null | undefined): ThemeId {
  return THEMES.find((theme) => theme.id === id)?.id ?? DEFAULT_THEME;
}

/** Put the person's theme on the page — the colours of `tokens.css` follow `data-theme` on `<html>`. */
export function applyTheme(id: string | null | undefined, root: HTMLElement = document.documentElement): void {
  root.dataset.theme = themeOf(id);
}
