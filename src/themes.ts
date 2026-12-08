/**
 * v0.47.0 (DEV-642) — the colour themes an app offers beside light and dark.
 *
 * The Director, 06.12.2026, next to a screenshot of Claude Code: „Prvý chcel by som mať aj v kokpite ale aj v našich
 * aplikáciach toršku živšie farby, dajú totiž prehľadnešiu obrazzovku … Avšak nechcem zahodiť túto farebnú kombináciu
 * čo máme, len by som chcel pridať ako ďaľšie nastavenie (theme).“ and „Tých theme časom budeme mať viac. Chcel by som,
 * aby "tmavé" a "svetlé" zostali tak ako sú, a aby bolo možné potom upresniť themu.“
 *
 * Light or dark stays the mode (the `dark` class, `ThemeToggle`); a theme is the set of colours on top of it, said by
 * `data-theme` on `<html>`, each with a light and a dark form in `tokens.css`. „Šedé“ is the colours as they were —
 * the default, so whoever chooses nothing sees nothing change. A new theme is one block of colours in `tokens.css` and
 * one entry here; every app offers it then without a change of its screens. The server keeps the person's choice as a
 * word; a word this list does not know reads as „Šedé“.
 *
 * v0.48.0 (DEV-656) — the Director, 07.12.2026: „…to čo je teraz "Základné" premenujeme na "Šedé"“ and „názvy budú:
 * "Šedé", "Tlmené", "Ostré"“. „Základná“ is „Šedé“ and „Živá“ is „Tlmené“, their colours unchanged; the words the apps
 * kept before (`zakladna`, `ziva`) read as the theme they became (`LEGACY_THEMES`), so nobody's choice is lost.
 * v0.48.0 (DEV-657) — „Ostré“: the saturated colours of Claude Code on black and white („Následne vytvoreme ostrejšie
 * farby ako je to v Claude toto nazveme "Ostré"“).
 * v0.50.0 (DEV-683) — every theme other than „Šedé“ is a whole palette (surfaces, text, accent, states, roles, levels,
 * the Manažér's decision, categories) in `tokens.css`: „Tlmené“ soft indigo, „Ostré“ black and white with a vivid blue
 * accent. The Director, 08.12.2026: „Medzi Šedým a Stlmeným žiadny rozdiel, a Osté mení sa len farba pozadia.“
 * v0.51.0 (DEV-686) — „Tlmené“ is gone. The Director, 08.12.2026, after seeing it: „Nastavenie Tlmené je zle čitateľné,
 * prosím vyhodiť nevidím v tom zmysel. Zostane Šedé a Ostré“. Whoever had it has „Šedé“ (`LEGACY_THEMES`).
 */

export interface ThemeOption {
  readonly id: string;
  /** The key of its name in the catalogs. */
  readonly label: string;
}

export const THEMES = [
  { id: "sede", label: "theme.sede" },
  { id: "ostre", label: "theme.ostre" },
] as const satisfies readonly ThemeOption[];

export type ThemeId = (typeof THEMES)[number]["id"];

export const DEFAULT_THEME: ThemeId = "sede";

/** The theme a stored word means: one of `THEMES`, else „Šedé“ — none chosen, or a word this version does not know.
 *  v0.51.0 (DEV-686): the words the apps still keep from earlier versions — `zakladna` (v0.47, now „Šedé“), `ziva`
 *  (v0.47) and `tlmene` („Tlmené“, gone) — are all such words, so the list of old words v0.48 kept is no longer
 *  needed: whoever chose one of them has „Šedé“. */
export function themeOf(id: string | null | undefined): ThemeId {
  return THEMES.find((theme) => theme.id === id)?.id ?? DEFAULT_THEME;
}

/** Put the person's theme on the page — the colours of `tokens.css` follow `data-theme` on `<html>`. */
export function applyTheme(id: string | null | undefined, root: HTMLElement = document.documentElement): void {
  root.dataset.theme = themeOf(id);
}
