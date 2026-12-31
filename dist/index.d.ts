import * as react from 'react';
import { ButtonHTMLAttributes, ReactNode, HTMLAttributes, InputHTMLAttributes, SelectHTMLAttributes } from 'react';
import { UseBoundStore, StoreApi } from 'zustand';

type ButtonVariant = "primary" | "secondary" | "danger" | "ghost";
type ButtonSize = "sm" | "md" | "lg";
interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
    /** Visual style. Defaults to `primary`. */
    variant?: ButtonVariant;
    /** Padding/text scale. Defaults to `md`. */
    size?: ButtonSize;
    children?: ReactNode;
}
declare function Button({ variant, size, className, children, type, ...rest }: ButtonProps): react.JSX.Element;

interface ConfirmInlineProps {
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
declare function ConfirmInline({ question, confirmLabel, cancelLabel, onConfirm, onCancel, busy }: ConfirmInlineProps): react.JSX.Element;

interface AppShellProps {
    /** The (composed) sidebar rail rendered on the left. */
    sidebar: ReactNode;
    /** Top header bar of the main column (e.g. a `<Header>`). Optional. */
    header?: ReactNode;
    /** Optional banner pinned above the header (announcements, env badges). */
    topBanner?: ReactNode;
    /** Page content rendered in the scrollable main region. */
    children?: ReactNode;
    /** Accessible name of the menu button that opens the sidebar on a narrow screen. NEX-Slovak default. */
    menuLabel?: string;
}
/**
 * The outer application frame: a full-height flex row with the sidebar on the left and a flex-column main area
 * (optional top banner + header, then the scrollable content) on the right.
 *
 * On a narrow screen (below `WIDE_SCREEN_QUERY` — a phone, a tablet held upright) the content takes the whole
 * width: the sidebar hides behind a menu button at the start of the header and slides over the content when
 * opened. It closes on Escape, on a tap beside it and when a `<NavItem>` is chosen; while closed it is hidden and
 * inert, so neither a finger nor the keyboard lands on it. On a wide screen nothing changes.
 *
 * The main region is `relative` on purpose so consumers can absolutely-position overlays inside it (NEX Studio
 * renders its PersistentTerminalsLayer there).
 */
declare function AppShell({ sidebar, header, topBanner, children, menuLabel, }: AppShellProps): react.JSX.Element;

/**
 * From this width up the sidebar stands beside the content (a computer, a tablet held landscape); below it the
 * sidebar hides behind the menu button in the header and slides over the content (a phone, a tablet held upright).
 */
declare const WIDE_SCREEN_QUERY = "(min-width: 1024px)";
interface ShellState {
    /** The screen is narrower than {@link WIDE_SCREEN_QUERY}: the sidebar is a drawer, always shown expanded. */
    narrow: boolean;
    /** The drawer is open (only ever `true` while `narrow`). */
    menuOpen: boolean;
    /** Close the drawer — a no-op on a wide screen. */
    closeMenu: () => void;
}
/** Provided by `<AppShell>`; outside of it the screen counts as wide and nothing is a drawer. */
declare const ShellContext: react.Context<ShellState>;
/**
 * Read the shell's layout state — e.g. an app's own sidebar content shows its labels whenever `narrow`, because
 * the drawer is never collapsed to icons.
 */
declare const useShell: () => ShellState;
/**
 * Whether {@link WIDE_SCREEN_QUERY} matches, following the window as it is resized or turned. Where the browser
 * cannot answer (a test environment without `matchMedia`), the screen counts as wide — the layout it always had.
 */
declare function useWideScreen(): boolean;

/** The expanded width when the app sets none — the sidebar's width before v0.21.0 (14rem). */
declare const SIDEBAR_DEFAULT_WIDTH = 224;
interface SidebarProps {
    /** Whether the rail is collapsed. State is OWNED BY THE APP. */
    collapsed: boolean;
    /** Toggle handler for the collapse button. */
    onToggleCollapse: () => void;
    /** Brand/logo block at the top (hidden when collapsed). */
    logo?: ReactNode;
    /** Footer block at the bottom (e.g. user card + presence toggle). */
    footer?: ReactNode;
    /** Nav body — compose shared `<NavItem>` / `<SectionLabel>` (and app extras). */
    children?: ReactNode;
    /** Toggle tooltip when expanded (click collapses). NEX-Slovak default. */
    collapseTitle?: string;
    /** Toggle tooltip when collapsed (click expands). NEX-Slovak default. */
    expandTitle?: string;
    /** Tooltip of the button that closes the sidebar while it is a drawer (narrow screen). NEX-Slovak default. */
    closeMenuTitle?: string;
    /** v0.21.0 — 28 px rows, a lower brand block and footer (see `DensityContext`). Off by default. */
    dense?: boolean;
    /** v0.34.0 — in a dense sidebar, 26 px rows (see `CompactRowsContext`). Off by default. */
    compactRows?: boolean;
    /** v0.21.0 — the expanded width in px; omitted = {@link SIDEBAR_DEFAULT_WIDTH}. */
    width?: number;
    /** v0.21.0 — with it the right edge becomes a handle that changes the width on a wide screen (not in the drawer,
        not collapsed); called once per finished change, so the app keeps the width where it wants. */
    onWidthChange?: (width: number) => void;
    minWidth?: number;
    maxWidth?: number;
    /** What a double click on the handle returns to. */
    defaultWidth?: number;
    /** The handle's accessible name. NEX-Slovak default. */
    resizeLabel?: string;
    /** v0.25.0 (DEV-243) — something that names the signed-in user (an id, an e-mail): the handle then works and the
        width the user sets is remembered for them in this browser. An app that keeps the width itself
        (`width` + `onWidthChange`, e.g. on its server like NEX Studio) is left as it is. */
    rememberWidthFor?: string | null;
}
/**
 * The collapsible sidebar container: a fixed-width rail (3.5rem collapsed /
 * 14rem expanded) with a header (logo + collapse toggle), a scrollable nav body
 * (`children`), and a footer slot. Provides `CollapseContext` so nested
 * `<NavItem>` / `<SectionLabel>` read the collapsed state without prop-threading.
 * Router-agnostic and store-agnostic — all data comes via slots / children.
 *
 * Inside `<AppShell>` on a narrow screen the sidebar is a drawer: always expanded (a drawer of icons would hide
 * the labels and save no room), and the collapse toggle becomes the button that closes the drawer.
 */
declare function Sidebar({ collapsed, onToggleCollapse, logo, footer, children, collapseTitle, expandTitle, closeMenuTitle, dense, compactRows, width, onWidthChange, minWidth, maxWidth, defaultWidth, resizeLabel, rememberWidthFor, }: SidebarProps): react.JSX.Element;

/** `full` — a list, a table, an overview: the whole width. `narrow` — a form or text to read. */
type PageWidth = "full" | "narrow";
interface PageProps extends Omit<HTMLAttributes<HTMLDivElement>, "title"> {
    /** The page's heading. */
    title?: ReactNode;
    /** One line under the heading — what the page is for. */
    subtitle?: ReactNode;
    /** Buttons on the right of the title row. */
    actions?: ReactNode;
    /** Defaults to `full`. */
    width?: PageWidth;
    children?: ReactNode;
}
declare function Page({ title, subtitle, actions, width, className, children, ...rest }: PageProps): react.JSX.Element;

/** Where a remembered width is kept: this prefix + whatever names the signed-in user (an id, an e-mail). */
declare const SIDEBAR_WIDTH_KEY_PREFIX = "nex-shared:sidebar-width:";
/** The width remembered for `user`, kept within `min`–`max`; `undefined` when none (or it cannot be read). */
declare function readRememberedWidth(user: string | null | undefined, min: number, max: number): number | undefined;
/** Remember `width` for `user`; the default width is not kept — the entry goes, so a new default applies later. */
declare function rememberWidth(user: string | null | undefined, width: number, defaultWidth: number): void;
/**
 * The sidebar width of the signed-in `user`, and the handler that changes and remembers it. Without a user nothing is
 * remembered and `onWidthChange` is `undefined` (the sidebar then keeps its fixed width). When another user signs in,
 * their own width is read.
 */
declare function useRememberedSidebarWidth(user: string | null | undefined, { min, max, defaultWidth }: {
    min: number;
    max: number;
    defaultWidth: number;
}): {
    width: number | undefined;
    onWidthChange: ((width: number) => void) | undefined;
};

interface ResizeHandleProps {
    /** The panel's width in px as it is now. */
    value: number;
    min: number;
    max: number;
    /** The width a double click returns to. */
    defaultValue: number;
    /** Which side of the handle the panel lies on — dragging away from the panel widens it. */
    panel: "left" | "right";
    /** Called while the width changes (drag, key) — the app shows it at once. */
    onResize: (width: number) => void;
    /** Called once when a change is finished (drag released, key pressed, double click) — the app keeps it. A drag
        that ends where it began still ends: the app learns that the dragging is over. */
    onResizeEnd: (width: number) => void;
    /** The accessible name, e.g. „Šírka bočného panela“. */
    label: string;
    /** Extra classes — the app positions the handle (e.g. `absolute inset-y-0 -right-1`). */
    className?: string;
}
/**
 * A draggable edge between a panel and the content (v0.21.0). Drag it with a mouse or a finger, move it with the arrow
 * keys (Home / End = narrowest / widest) or double-click it to return to the default width. It never leaves the
 * bounds. A `separator` with `aria-valuenow`, so a screen reader says the width. Store-agnostic: the app keeps the
 * width wherever it wants (`onResizeEnd`).
 */
declare function ResizeHandle({ value, min, max, defaultValue, panel, onResize, onResizeEnd, label, className, }: ResizeHandleProps): react.JSX.Element;

/**
 * v0.21.0 — whether the sidebar is dense: 28 px rows, a lower brand block and a one-line footer, so an app with many
 * entries keeps them all in view (NEX Studio Visual: 17 entries and more coming). Provided by the shared `<Sidebar
 * dense>`; `<NavItem>`, `<Brand>` and `<SectionDivider>` read it. Off by default — every other app keeps its look.
 * On a touch screen a row stays at least 24 px regardless (the `pointer: coarse` rule in `tokens.css`).
 */
declare const DensityContext: react.Context<boolean>;
/** Read whether the nearest `<Sidebar>` is dense. */
declare const useDense: () => boolean;
/**
 * v0.34.0 — in a dense sidebar, 26 px rows instead of 28 (DEV-318: NEX Studio Visual holds 22 entries at 1280×800
 * without scrolling; the Director 06.11.2026 on lowering its rows by 2 px: „Súhlasím“). Provided by `<Sidebar dense
 * compactRows>`; read by `<NavItem>`. Off by default — an app on the template keeps its 28 px rows; it tightens only a
 * dense sidebar, and on a touch screen a row stays at least 24 px regardless.
 */
declare const CompactRowsContext: react.Context<boolean>;
/** Read whether the nearest `<Sidebar>` has compact rows. */
declare const useCompactRows: () => boolean;

/**
 * A thin line between groups of sidebar entries (v0.21.0) — where a group needs no heading of its own (NEX Studio
 * Visual: „Nastavenia“ above the single entry „Nastavenia“ said the same thing twice). Takes no room for words.
 */
declare function SectionDivider(): react.JSX.Element;

interface NavItemProps {
    /** Leading icon (decorative — the `label` is the accessible name). */
    icon: ReactNode;
    /** Visible text label (hidden when the sidebar is collapsed). */
    label: string;
    /** Highlight as the current route. The app computes this (e.g. via its router). */
    active?: boolean;
    /** Render greyed-out and non-interactive (kept visible for discoverability). */
    disabled?: boolean;
    /** Tooltip shown when disabled — explain why + how to enable. */
    disabledTitle?: string;
    /** DEV-563: what the entry is for, in one sentence — said on hover after the name, also in a collapsed sidebar.
     *  A disabled entry keeps saying why it is disabled (`disabledTitle`). */
    hint?: string;
    /** DEV-242: how many wait behind the entry — shown as „(3)“ beside the label and kept visible when a long label is
     *  cut to one line. Nothing for 0 or none. */
    count?: number;
    /** Show a dot beside the label (e.g. a queue awaiting the user). */
    badge?: boolean;
    /** Accessible name for the badge dot (only used when `badge`). */
    badgeLabel?: string;
    /**
     * The dot's colour: `attention` (amber, the default) when something waits for the user, `danger` (red) when
     * something is broken — e.g. failed checks.
     */
    badgeTone?: "attention" | "danger";
    /** Click handler — the app wires navigation here (router-agnostic lib). */
    onClick?: () => void;
    /** Optional anchor target; when set (and enabled) the item renders as `<a>`. */
    href?: string;
}
/**
 * A single navigation entry. Router-agnostic: the consuming app passes `active`
 * (computed from its own router) and either `onClick` or `href`. With `onClick`
 * and no `href` it renders a `<button>` (NEX Studio's navigate-on-click model);
 * with an `href` it renders an `<a>`. Reads the collapsed state from context.
 */
declare function NavItem({ icon, label, active, disabled, disabledTitle, hint, badge, badgeLabel, badgeTone, count, onClick, href, }: NavItemProps): react.JSX.Element;

interface SectionLabelProps {
    /** Section heading text (rendered uppercase). */
    label: string;
}
/**
 * A small uppercase section heading inside the sidebar nav. Collapses to a thin
 * spacer when the rail is collapsed (reads the state from `CollapseContext`).
 */
declare function SectionLabel({ label }: SectionLabelProps): react.JSX.Element;

interface HeaderProps {
    /** Left-aligned slot content. */
    left?: ReactNode;
    /** Right-aligned slot content (pushed to the far end). */
    right?: ReactNode;
    /** Full custom content — overrides the left/right slots when provided. */
    children?: ReactNode;
    /** Extra classes appended to the header chrome. */
    className?: string;
}
/**
 * The top header bar chrome: a dark row at least 2.5rem high (taller on a touch screen, where its controls are). Provide either `children`
 * (full control) or the `left` / `right` slots. Store- and router-agnostic — the
 * consuming app supplies its own breadcrumb / status content.
 */
declare function Header({ left, right, children, className }: HeaderProps): react.JSX.Element;

interface BrandProps {
    /** 1–2 letter app initials shown in the colored square (e.g. "NS", "NI"). */
    initials: string;
    /** App name shown next to the square (e.g. "NEX Studio"). */
    name: string;
    /** Optional version line under the name — the app passes its own string
        (build-time VITE_APP_VERSION for Studio, runtime /session for Inbox). */
    version?: string;
    /** Square background (Tailwind class). Defaults to the NEX indigo brand. */
    squareClassName?: string;
}
/**
 * The sidebar brand block: a colored rounded square with the app initials, the
 * app name, and an optional version line beneath it. Promoted from the NEX
 * Studio vzor (E1 unification, CR-NS-066) so every app's logo slot renders
 * identically — pass `logo={<Brand initials="NI" name="NEX Inbox" version={v} />}`.
 * Theme-aware via --color-* tokens (name + version resolve in light & dark). The
 * shared <Sidebar> hides the whole logo slot when collapsed, so this need not be
 * collapse-aware.
 */
declare function Brand({ initials, name, version, squareClassName }: BrandProps): react.JSX.Element;

interface UserCardProps {
    /** Avatar initials (e.g. first letter of the username, uppercased). */
    initials: string;
    /** Primary line — the logged-in user / session label. */
    name: string;
    /** Optional secondary line (e.g. "Director · Ri"). */
    subtitle?: string;
    /** Optional logout handler. When omitted the logout button is NOT rendered
        (e.g. NEX Inbox's re-launch model has no logout — CR-002). */
    onLogout?: () => void;
    /** Tooltip for the logout button. NEX-Slovak default. */
    logoutTitle?: string;
    /** v0.21.0 — the app's own small controls beside the logout button (e.g. a presence toggle), so the footer
        stays one line. Shown also when the sidebar is collapsed. */
    actions?: ReactNode;
}
/**
 * The sidebar-footer user card: a round avatar with initials, the user name, an
 * optional role subtitle, and an optional logout button. Promoted from the NEX
 * Studio vzor (E1 unification, CR-NS-066) — pass `footer={<UserCard .../>}`.
 * Collapse-aware (avatar-only when the rail is collapsed) and theme-aware.
 */
declare function UserCard({ initials, name, subtitle, onLogout, logoutTitle, actions, }: UserCardProps): react.JSX.Element;

interface ThemeToggleProps {
    /** Current theme. State is OWNED BY THE APP (Studio ThemeContext / Inbox uiStore). */
    theme: "light" | "dark";
    /** Toggle handler. */
    onToggle: () => void;
    /** aria-label (full action description) when currently dark (click → light). */
    toLightLabel?: string;
    /** aria-label (full action description) when currently light (click → dark). */
    toDarkLabel?: string;
    /** Short hover tooltip (target theme name) when currently dark. */
    toLightTitle?: string;
    /** Short hover tooltip (target theme name) when currently light. */
    toDarkTitle?: string;
}
/**
 * The top-bar theme toggle (Sun ↔ Moon) — promoted from the NEX Inbox vzor
 * (E1 unification, CR-NS-066; Inbox's top-right placement is the vzor for this
 * element). Presentational + theme-state-agnostic: the app passes its current
 * `theme` and an `onToggle`. Render it in the shared <Header> `right` slot.
 */
declare function ThemeToggle({ theme, onToggle, toLightLabel, toDarkLabel, toLightTitle, toDarkTitle, }: ThemeToggleProps): react.JSX.Element;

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
interface ThemeOption {
    readonly id: string;
    /** The key of its name in the catalogs. */
    readonly label: string;
}
declare const THEMES: readonly [{
    readonly id: "sede";
    readonly label: "theme.sede";
}, {
    readonly id: "ostre";
    readonly label: "theme.ostre";
}];
type ThemeId = (typeof THEMES)[number]["id"];
declare const DEFAULT_THEME: ThemeId;
/** The theme a stored word means: one of `THEMES`, else „Šedé“ — none chosen, or a word this version does not know.
 *  v0.51.0 (DEV-686): the words the apps still keep from earlier versions — `zakladna` (v0.47, now „Šedé“), `ziva`
 *  (v0.47) and `tlmene` („Tlmené“, gone) — are all such words, so the list of old words v0.48 kept is no longer
 *  needed: whoever chose one of them has „Šedé“. */
declare function themeOf(id: string | null | undefined): ThemeId;
/** Put the person's theme on the page — the colours of `tokens.css` follow `data-theme` on `<html>`. */
declare function applyTheme(id: string | null | undefined, root?: HTMLElement): void;

interface ThemePickerProps {
    /** The person's theme now (a word the server kept; an unknown one reads as „Šedé“). */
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
declare function ThemePicker({ theme, onChange, disabled, compact }: ThemePickerProps): react.JSX.Element;

interface NavIconProps {
    /** A full-Unicode emoji glyph (e.g. "🏠"). The system color-emoji font renders
        it fully colored — no CSS needed (Director directive 2026-05-15). */
    glyph: string;
}
/**
 * A colored nav icon: wraps an emoji glyph in the canonical sizing box used by
 * the NEX Studio vzor (E1 unification, CR-NS-066). Pass to <NavItem icon=...>:
 * `<NavItem icon={<NavIcon glyph="🏠" />} ... />`. Decorative (aria-hidden) —
 * the NavItem `label` is the accessible name.
 */
declare function NavIcon({ glyph }: NavIconProps): react.JSX.Element;

/** `xs` a time, `sm` a date, a number or a phone, `md` a short text, `lg` an ordinary field, `full` a long text,
 *  `auto` as wide as its content (a select's options). */
type FieldWidth = "xs" | "sm" | "md" | "lg" | "full" | "auto";
declare function fieldWidthClass(className: string, width: FieldWidth): string;
declare function inputWidth(type: string | undefined, width: FieldWidth | undefined): FieldWidth;

interface InputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "width"> {
    /** Mark the field invalid → red border + `aria-invalid`. */
    invalid?: boolean;
    /** How wide the field is (DEV-518) — by default by its type: a time narrow, a date or a number a little wider, an
     *  ordinary field up to a reasonable column; `full` for a long text. A width in `className` wins. */
    width?: FieldWidth;
}
declare function Input({ invalid, width, className, ...rest }: InputProps): react.JSX.Element;

interface PasswordInputProps extends Omit<InputProps, "type"> {
    /** Offer the eye that shows the typed password. */
    reveal?: boolean;
    /** What the eye's label names („Zobraziť: Nové heslo“); without it the eye says only „Zobraziť heslo“. */
    revealLabel?: string;
}
declare function PasswordInput({ reveal, revealLabel, className, autoComplete, ...rest }: PasswordInputProps): react.JSX.Element;

/** Why a typed text is not taken: not a date's form, no such day, before `min`, after `max`. */
type DateProblem = "form" | "day" | "early" | "late";
type DateRead = {
    iso: string;
    problem: null;
} | {
    iso: null;
    problem: DateProblem;
};
interface DateInputProps extends Omit<InputProps, "type" | "value" | "defaultValue" | "onChange" | "min" | "max" | "width"> {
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
/** A date as yyyy-mm-dd the way the field shows it — dd.mm.yyyy; "" for none or for what is not such a date. */
declare function formatDateInput(iso: string | null | undefined): string;
/** What a person typed, read as a date between `min` and `max` (yyyy-mm-dd). An empty text is no date (""). */
declare function parseDateInput(text: string, min?: string, max?: string): DateRead;
declare function DateInput({ value, onChange, min, max, width, className, invalid, disabled, onBlur, ...rest }: DateInputProps): react.JSX.Element;

interface SelectProps extends Omit<SelectHTMLAttributes<HTMLSelectElement>, "width"> {
    /** Mark the field invalid → red border + `aria-invalid`. */
    invalid?: boolean;
    /** How wide the select is (DEV-518) — by default as wide as its options, up to a reasonable column. A width in
     *  `className` wins. */
    width?: FieldWidth;
    /** `<option>` children. */
    children?: ReactNode;
}
declare function Select({ invalid, width, className, children, ...rest }: SelectProps): react.JSX.Element;

interface CardProps extends HTMLAttributes<HTMLDivElement> {
    children?: ReactNode;
}
declare function Card({ className, children, ...rest }: CardProps): react.JSX.Element;

/**
 * The one progress bar of NEX Studio Visual and the apps it builds (DEV-730): a line above it — what is done on the
 * left, the percentage on the right — and the fill below, green (the fill shows completed progress, and green = done);
 * a failed work turns it red. Until 11.12.2026 the bar lived in the cockpit alone (DEV-649 — the Director, 06.12.2026:
 * „indikátor by som chcel mať zelenou farbou a s percentami“); the apps' background work drew its own, in the accent and
 * without a percentage. The Director, 11.12.2026: „…indikátor by som chcel zelenou farbou a s percentami ako už máme
 * vo viacerých miestach“.
 */
interface ProgressBarProps {
    /** 0–100. */
    percent: number;
    /** What is done, said on the left above the bar. */
    label: ReactNode;
    /** Names the bar for a screen reader. */
    name: string;
    /** The work failed — the fill is red. */
    failed?: boolean;
    /** The fill's test id. */
    fillTestId?: string;
}
declare function ProgressBar({ percent, label, name, failed, fillTestId }: ProgressBarProps): react.JSX.Element;

type BadgeVariant = "neutral" | "muted";
interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
    /** Color preset. Defaults to `neutral`. Pass `className` for ad-hoc colors. */
    variant?: BadgeVariant;
    /** Subtle attention animation (e.g. a pending decision). */
    pulse?: boolean;
    children?: ReactNode;
}
declare function Badge({ variant, pulse, className, children, ...rest }: BadgeProps): react.JSX.Element;

type StatusBadgeStatus = "success" | "warning" | "error" | "info" | "neutral";
interface StatusBadgeProps extends HTMLAttributes<HTMLSpanElement> {
    /** Semantic state → color pair from tokens.css. Defaults to `neutral`. */
    status?: StatusBadgeStatus;
    /** Subtle attention animation (e.g. a pending state). */
    pulse?: boolean;
    children?: ReactNode;
}
declare function StatusBadge({ status, pulse, className, children, ...rest }: StatusBadgeProps): react.JSX.Element;

interface IconButtonProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "children"> {
    /** The icon element. Consumer-supplied — nex-shared ships no icon library, so the
     *  app passes its own icon node (e.g. a lucide element or an inline <svg>). */
    icon: ReactNode;
    /** REQUIRED accessible name — an icon-only button has no visible text label. */
    "aria-label": string;
    /** Visual style (shared vocabulary with <Button>). Defaults to `ghost` — the
     *  quiet look used for table row actions (edit / deactivate). */
    variant?: ButtonVariant;
    /** Square padding scale. Defaults to `md`. */
    size?: ButtonSize;
}
declare function IconButton({ icon, variant, size, className, type, ...rest }: IconButtonProps): react.JSX.Element;

interface RowActionProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "children" | "type"> {
    /** The action's name — on hover and for a screen reader. Defaults to „Upraviť“ / „Vymazať“ in the app's language;
     *  an app may say more („Vymazať modul“). */
    label?: string;
}
/** Edit a row — the pencil. */
declare function RowEditButton({ label, ...rest }: RowActionProps): react.JSX.Element;
/** Delete a row — the bin, red on hover. A refused delete stays drawn, `disabled` with its reason in `title`. */
declare function RowDeleteButton({ label, ...rest }: RowActionProps): react.JSX.Element;

type DataTableAlign = "left" | "center" | "right";
interface DataTableColumn<Row> {
    /** Stable column id (React key). Also the property read from the row when
     *  `render` is omitted. */
    key: string;
    /** Header cell content. */
    header: ReactNode;
    /** Custom cell renderer. When omitted, `row[key]` is shown as text. */
    render?: (row: Row) => ReactNode;
    /** Horizontal alignment of the header + body cells. Defaults to `left`. */
    align?: DataTableAlign;
    /** Extra classes appended to each body cell in this column. */
    className?: string;
    /** DEV-242: this column holds long text (a title with its description, a note) and may wrap. Every other value —
     *  a number, a date, an amount, a state, a person — stays on one line; that is the default. */
    wrap?: boolean;
}
interface DataTableProps<Row> {
    /** Column config (in display order). Generic over the row type. */
    columns: DataTableColumn<Row>[];
    /** Row data. */
    rows: Row[];
    /** Stable React key per row. */
    getRowKey: (row: Row) => string | number;
    /** Optional trailing actions column (e.g. <IconButton> edit / deactivate). */
    rowActions?: (row: Row) => ReactNode;
    /** Header label for the trailing actions column. Defaults to empty. */
    rowActionsHeader?: ReactNode;
    /** Shown (spanning all columns) when `rows` is empty. */
    emptyMessage?: ReactNode;
    /** Appended to the outer wrapper. */
    className?: string;
}
declare function DataTable<Row>({ columns, rows, getRowKey, rowActions, rowActionsHeader, emptyMessage, className, }: DataTableProps<Row>): react.JSX.Element;

/**
 * Structured create/edit form layout kit — the canonical NEX admin form look
 * (see the NEX Studio Users create/edit form): a responsive grid of labelled
 * fields plus a consistent right-aligned action row. All labels are props/children,
 * so nothing is hardcoded Slovak — the consumer supplies "Uložiť" / "Zrušiť" etc.
 *
 *   <FormGrid>
 *     <FormField label="Email" htmlFor="email" required>
 *       <Input id="email" … />
 *     </FormField>
 *     <FormField label="Rola" htmlFor="role">
 *       <Select id="role" …>…</Select>
 *     </FormField>
 *   </FormGrid>
 *   <FormActions submitLabel="Uložiť" onSubmit={…} cancelLabel="Zrušiť" onCancel={…} />
 */
interface FormGridProps extends HTMLAttributes<HTMLDivElement> {
    /** Column count on desktop (md+). Mobile is always a single column. Defaults to 2. */
    columns?: 1 | 2;
    children?: ReactNode;
}
declare function FormGrid({ columns, className, children, ...rest }: FormGridProps): react.JSX.Element;
interface FormFieldProps {
    /** Field label text. */
    label: ReactNode;
    /** `id` of the control — wires `<label htmlFor>` for a11y. */
    htmlFor?: string;
    /** Appends a `*` marker to the label. */
    required?: boolean;
    /** Helper text under the control (hidden when `error` is set). */
    hint?: ReactNode;
    /** Error text under the control (replaces `hint`, error-colored). */
    error?: ReactNode;
    /** Span both columns of a 2-column FormGrid. */
    full?: boolean;
    /** The control (Input / Select / …). */
    children?: ReactNode;
}
declare function FormField({ label, htmlFor, required, hint, error, full, children, }: FormFieldProps): react.JSX.Element;
interface FormActionsProps {
    /** Custom action content. When supplied, the built-in buttons are NOT rendered —
     *  the row becomes a plain right-aligned flex container for the consumer's nodes. */
    children?: ReactNode;
    /** Primary button label (consumer-supplied, e.g. "Uložiť"). Renders a primary
     *  button when set. */
    submitLabel?: ReactNode;
    /** Primary button click handler. */
    onSubmit?: () => void;
    /** Secondary button label (e.g. "Zrušiť"). Renders a secondary button when set. */
    cancelLabel?: ReactNode;
    /** Secondary button click handler. */
    onCancel?: () => void;
    /** Disables the primary button (in-flight call or invalid form). */
    submitDisabled?: boolean;
    /** Appended to the row wrapper. */
    className?: string;
}
declare function FormActions({ children, submitLabel, onSubmit, cancelLabel, onCancel, submitDisabled, className, }: FormActionsProps): react.JSX.Element;

/**
 * ReleaseNotes — the unified, user-facing changelog renderer ("Čo je nové")
 * for ALL ICC apps (E1 unification; the changelog look lives in nex-shared like
 * the chrome, Director-approved). Ported 1:1 from the NEX Studio vzor
 * (`pages/UpdatesPage.tsx`) as a pure presentation component: the consumer
 * fetches its own release notes and feeds them in via props.
 *
 * Markdown is rendered with react-markdown + remark-gfm + the local CodeBlock
 * override. Both react-markdown and remark-gfm are peerDependencies (provided
 * by the consuming app at runtime) and are NOT bundled into dist.
 */
interface ReleaseNote {
    version: string;
    released_at: string | null;
    markdown: string;
}
interface ReleaseNotesProps {
    notes: ReleaseNote[];
    loading?: boolean;
    error?: string | null;
    onDismissError?: () => void;
    /** Appended to the subtitle, e.g. "… v jednotlivých verziách NEX Studio." */
    appName?: string;
    /**
     * How wide the page is: `"narrow"` (default, DEV-251 — text to read) or `"full"` — the whole space beside the menu.
     * NEX Studio Visual uses the full width on every page (DEV-332, Director 09.11.2026: „aby obrazovka bola využitá
     * aspoň na 90%“); an app that does not ask keeps its page as it was.
     */
    width?: "narrow" | "full";
}
/**
 * Full "Aktualizácie" page content: title + subtitle, error banner, loading /
 * empty states, and the expandable per-version card list (newest default-open).
 */
declare function ReleaseNotes({ notes, loading, error, onDismissError, appName, width, }: ReleaseNotesProps): react.JSX.Element;

interface CodeBlockProps {
    children: string;
    language?: string;
}
/**
 * Code block with copy-to-clipboard button. Ported into nex-shared (E1
 * unification) from the NEX Studio vzor `components/markdown/CodeBlock.tsx`.
 * Icons are inline SVG (no lucide) per the nex-shared zero-dep / emoji+SVG rule.
 */
declare function CodeBlock({ children, language }: CodeBlockProps): react.JSX.Element;

/**
 * Generic, configurable HTTP-client factory (E1 Phase B4, CR-NS-051).
 *
 * Extracted verbatim from NEX Studio's `services/api.ts` machinery — the moving
 * parts (base URL, token storage, error envelope, 401 behavior) become config so
 * NEX Studio / Inbox / Ledger share ONE client. Pure TS: NO Tailwind, NO
 * react-router, NO stores, NO app imports. Uses the platform `fetch`.
 */
type HttpMethod = "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
/** Optional per-request overrides. */
interface RequestOptions {
    /** Extra headers merged after the defaults — callers can override them. */
    headers?: Record<string, string>;
    /** Passed straight to `fetch` for cancellation support. */
    signal?: AbortSignal;
    /** When true, do not attach the Authorization header. */
    skipAuth?: boolean;
    /** When true, do not run the 401 handler (callback + onUnauthorized). */
    skipAuthRedirect?: boolean;
    /** Extra query string parameters, serialized with `URLSearchParams`. */
    params?: Record<string, string | number | boolean | undefined | null>;
}
/** Richer error envelope fields (inbox/ledger style) — all optional. */
interface ApiErrorEnvelope {
    code?: string;
    symbol?: string;
    resolution?: string;
}
/**
 * Error raised whenever a request does not complete with a 2xx status. The
 * parsed body (if any) is preserved on `data` so feature code can surface
 * backend validation messages. Optional `code`/`symbol`/`resolution` carry the
 * richer inbox/ledger envelopes when present.
 */
declare class ApiError extends Error {
    readonly status: number;
    readonly data: unknown;
    readonly code?: string;
    readonly symbol?: string;
    readonly resolution?: string;
    constructor(status: number, message: string, data?: unknown, extra?: ApiErrorEnvelope);
}
/**
 * The sentence a server gave for refusing a request (v0.32.0, DEV-309) — the FastAPI `{detail: "…"}` of the ICC app
 * template and the cockpit, or the sentence inside an object detail (`{detail: {detail: "…"}}`). `""` when the refusal
 * carries none — a network failure, a 500 page, a validation list — and the caller says its own general sentence.
 * 05.11.2026 NEX Manager: the server said „Tento e-mail už používa iný používateľ.“ and the person read „Uloženie
 * zlyhalo. Skús to znova.“
 */
declare function refusalSentence(err: unknown): string;
/** Configuration for {@link createApiClient}. */
interface ApiClientConfig {
    /** Absolute origin or "" for same-origin (the app resolves this). */
    baseUrl: string;
    /** REST version prefix prepended to every path. Defaults to `/api/v1`. */
    apiPrefix?: string;
    /** Returns the current bearer token (or null). Called per request. */
    getToken: () => string | null;
    /** Invoked on a 401 (unless `skipAuthRedirect`) AFTER the registered auth callback. */
    onUnauthorized?: () => void;
    /** Build an error message from a failed response. Defaults to the FastAPI `{detail}` shape. */
    errorParser?: (status: number, body: unknown) => string;
    /** Optional per-request timeout in ms (aborts the fetch). */
    timeout?: number;
    /** When set, a request-id header with this name is added to every request. */
    requestIdHeader?: string;
    /** Generates the request-id value (used only when `requestIdHeader` is set). */
    requestIdGenerator?: () => string;
}
/** The configured client surface. */
interface ApiClient {
    request<T>(method: HttpMethod, path: string, body?: unknown, options?: RequestOptions): Promise<T>;
    get<T>(path: string, options?: RequestOptions): Promise<T>;
    post<T>(path: string, body?: unknown, options?: RequestOptions): Promise<T>;
    put<T>(path: string, body?: unknown, options?: RequestOptions): Promise<T>;
    patch<T>(path: string, body?: unknown, options?: RequestOptions): Promise<T>;
    delete<T>(path: string, options?: RequestOptions): Promise<T>;
}
/**
 * Register a callback invoked on every 401 (before `config.onUnauthorized`).
 * Intended to be called once by the app's auth store to clear in-memory state
 * without performing its own redirect.
 */
declare function registerAuthCallback(cb: () => void): void;
/** A change the client made on the server: its method and the path without the API prefix (no query). */
interface ServerChange {
    method: Exclude<HttpMethod, "GET">;
    path: string;
}
/**
 * Listen to every change the client makes on the server (a POST, PUT, PATCH or DELETE that succeeded). A shared copy
 * of server data — the signed-in person, a chosen project, a list one screen loads and another changes — listens and
 * refreshes itself, so a change made on one screen shows on every other one without reloading the page. 05.11.2026
 * NEX Manager: the admin changed his own e-mail in Používatelia and Moje konto kept the old one. Returns the function
 * that stops listening. A listener that throws breaks neither the request nor the other listeners.
 */
declare function onServerChange(listener: (change: ServerChange) => void): () => void;
/**
 * Create a configured HTTP client. The returned object exposes `get/post/put/
 * patch/delete` plus the low-level `request<T>`.
 */
declare function createApiClient(config: ApiClientConfig): ApiClient;

/**
 * Shared FE auth-store factory (E1 Phase C, CR-NS-052). FE-only — pure Zustand,
 * no backend, no router, no app stores. Mode-discriminated:
 *
 *   - **mode 'login'** (NEX Studio, internal tools): username/password login,
 *     persists {token, user} (Zustand persist), bridges the token to the
 *     api-client's token storage via `setToken`, wires `registerAuthCallback`
 *     so a 401 clears the store.
 *   - **mode 'token-launch'** (Inbox/Ledger, Genesis-launched apps): session
 *     metadata only (no token, no persist); `useSessionProbe` runs `getUser`
 *     on mount; a 401 redirects to `redirectOnUnauthorized` (the api-client
 *     handles the redirect; this store just clears).
 *
 * The backend auth stays per-project — this is only the shared FE plumbing.
 */

type AuthMode = "login" | "token-launch";
/**
 * Configuration for {@link createAuthStore}. `T` is the app's user type; `A` is
 * the login action's argument tuple (e.g. `[string, string]` for username +
 * password) — kept positional so the consuming app's existing `login(u, p)`
 * call sites stay unchanged.
 */
interface AuthConfig<T, A extends unknown[] = unknown[]> {
    mode: AuthMode;
    /** localStorage key for the Zustand persist (mode 1). Default: `nex-auth`. */
    persistKey?: string;
    /** Probe the current user (`GET /auth/me` or `/session`) — app supplies the call. */
    getUser: () => Promise<T>;
    /** Authenticate (mode 1). Returns the raw token + user; the app maps its own response shape. */
    login?: (...args: A) => Promise<{
        token: string;
        user: T;
    }>;
    /** Invalidate the session on the backend (mode 1 logout). Best-effort. */
    logout?: () => Promise<void>;
    /**
     * Bridge the token to wherever the api-client reads it (mode 1). Called with
     * the token on login and `null` on logout / failed revalidation. Keeps the
     * api-client's `getToken` contract (e.g. localStorage) app-side.
     */
    setToken?: (token: string | null) => void;
    /** Where ProtectedRoute / a 401 sends an unauthenticated user (e.g. `/login`). */
    redirectOnUnauthorized: string;
    /** Side-effect after a successful login (e.g. presence reset) — NOT baked in the lib. */
    onLogin?: (user: T) => void;
    /** Optional post-login gate (e.g. must-change-password) — returns false to block. */
    validateAfterLogin?: (user: T) => boolean;
}
/** Mode-1 store shape (token + user + actions). */
interface LoginAuthState<T, A extends unknown[]> {
    token: string | null;
    user: T | null;
    login: (...args: A) => Promise<void>;
    logout: () => Promise<void>;
    fetchMe: () => Promise<void>;
}
/** Mode-2 store shape (session metadata, no token). */
interface TokenLaunchAuthState<T> {
    user: T | null;
    ready: boolean;
    probe: () => Promise<void>;
    clear: () => void;
}
/** Mode-1 module: login store + convenience login hook. */
interface LoginAuthModule<T, A extends unknown[]> {
    /** The bound Zustand hook ({@link LoginAuthState}). */
    useAuthStore: UseBoundStore<StoreApi<LoginAuthState<T, A>>>;
    /** Where an unauthenticated user is redirected (mirrors the config). */
    redirectOnUnauthorized: string;
    /** Convenience login hook with local loading/error. */
    useLogin: () => {
        login: (...args: A) => Promise<void>;
        loading: boolean;
        error: string | null;
    };
}
/** Mode-2 module: session store + probe hook. */
interface TokenLaunchAuthModule<T> {
    /** The bound Zustand hook ({@link TokenLaunchAuthState}). */
    useAuthStore: UseBoundStore<StoreApi<TokenLaunchAuthState<T>>>;
    redirectOnUnauthorized: string;
    /** Runs `getUser` on mount and tracks `ready`. */
    useSessionProbe: () => {
        user: T | null;
        ready: boolean;
    };
}
/** Union of the per-mode modules (the impl return type). */
type AuthModule<T, A extends unknown[]> = LoginAuthModule<T, A> | TokenLaunchAuthModule<T>;
declare function createAuthStore<T, A extends unknown[] = unknown[]>(config: AuthConfig<T, A> & {
    mode: "login";
}): LoginAuthModule<T, A>;
declare function createAuthStore<T, A extends unknown[] = unknown[]>(config: AuthConfig<T, A> & {
    mode: "token-launch";
}): TokenLaunchAuthModule<T>;

interface ProtectedRouteProps {
    /** Whether a token / session currently exists (the app reads its store). */
    authed: boolean;
    /** Revalidate on mount (e.g. fetchMe / session probe). Runs only when `authed`. */
    validate?: () => Promise<void>;
    /**
     * Re-check auth AFTER `validate` resolves (the token may have been cleared by
     * an expired-session revalidation). Defaults to the initial `authed`.
     */
    isAuthed?: () => boolean;
    /** Rendered when unauthenticated — the app supplies its router redirect (e.g. `<Navigate>`). */
    redirect: ReactNode;
    children: ReactNode;
}
/**
 * Config-driven auth guard. Router-agnostic: the consuming app reads its own
 * store (`authed` / `isAuthed`), supplies the revalidation (`validate`) and the
 * redirect element (`redirect`). Shows nothing until `validate` settles so there
 * is no flash of protected content or a premature redirect.
 */
declare function ProtectedRoute({ authed, validate, isAuthed, redirect, children }: ProtectedRouteProps): react.JSX.Element | null;

/** Credentials collected by the form. `username` carries the identity value
 *  (a username or, in `email` mode, the email string). */
interface LoginCreds {
    username: string;
    password: string;
}
interface LoginFormProps {
    /** Which identity field — changes the label/type/autocomplete. Default `username`. */
    fieldLabel?: "username" | "email";
    /** Called with trimmed creds when the form is submitted (both fields non-empty). */
    onSubmit: (creds: LoginCreds) => void | Promise<void>;
    /** Disables inputs + submit; the submit shows the loading label. */
    loading?: boolean;
    /** Error message shown above the submit button. */
    error?: string | null;
    /** Fired on any field edit (e.g. to clear an externally-owned error). */
    onChange?: () => void;
    /** Focus the identity field on mount. */
    autoFocus?: boolean;
    /** Show the password visibility toggle. Default `true`. */
    showPasswordToggle?: boolean;
    identityLabel?: string;
    passwordLabel?: string;
    submitLabel?: string;
    loadingLabel?: string;
    identityPlaceholder?: string;
    passwordPlaceholder?: string;
}
declare function LoginForm({ fieldLabel, onSubmit, loading, error, onChange, autoFocus, showPasswordToggle, identityLabel, passwordLabel, submitLabel, loadingLabel, identityPlaceholder, passwordPlaceholder, }: LoginFormProps): react.JSX.Element;

/**
 * Shared TS contracts for the unified Settings/Admin kit (CR-NS-078).
 *
 * Domain shapes mirror each ICC app's settings/user/session serializers at the
 * canonical boundary the Director approved: user-active is canonical `is_active`,
 * roles stay per-app (the kit receives `roleOptions` + capability booleans /
 * predicates, NEVER role-string literals). Apps map their own serializer field
 * names onto these on the way in.
 */
/** The canonical settings tabs. An app enables a subset via `SettingsKitConfig.tabs`. `konto` (v0.15.1) is
 *  the self-service "Moje konto" tab (every user edits their OWN account — the self-scoped Users tab). */
/** DEV-523: `web` — the accounts of the app's web (requests the admin decides), in an app with a web.
 *  DEV-535: `guide` — how well Sprievodca works (goals reached, steps missing in its catalog, ideas), for the admin. */
type SettingsTabId = "system" | "agents" | "users" | "sessions" | "konto" | "web" | "guide";
/**
 * Serialised user row. `role` is an opaque string (role-agnostic kit) — the app
 * supplies `roleOptions` + a `roleClass` predicate for display, never a literal.
 * Canonical active flag is `is_active`.
 */
interface UserRead {
    id: string;
    username: string;
    email: string;
    /** Opaque per-app role identifier (kit never compares against literals). */
    role: string;
    /** Canonical soft-disable flag (Director-approved canonical field). */
    is_active: boolean;
    /** Given name (nullable — legacy users / apps without names may omit it). */
    first_name?: string | null;
    /** Family name (nullable). */
    last_name?: string | null;
    /** Telegram chat_id for agent notifications (nullable; apps without it omit). */
    telegram_chat_id?: string | null;
    /** The person's own language (`sk`, `hu`, `en`); empty = they chose none and follow the installation's (DEV-415). */
    language?: string | null;
    /** ISO-8601 timestamp. */
    created_at: string;
    /** ISO-8601 timestamp. */
    updated_at: string;
}
/**
 * Serialised user-session row — a per-user JWT lifecycle anchor. `token_version`
 * is bumped on logout/password-change to invalidate outstanding JWTs.
 */
interface UserSessionRead {
    id: string;
    user_id: string;
    /** v0.27.0 (DEV-252) — optional: apps on the template keep sessions in the database and have no token version;
     *  the panel then leaves the column „tv“ out. */
    token_version?: number;
    /** ISO-8601 timestamp. */
    last_seen_at: string;
    /** ISO-8601 timestamp. */
    created_at: string;
    /** ISO-8601 timestamp. */
    updated_at: string;
}
/** Runtime type of a system-setting `value` — drives the input widget. */
type SystemSettingValueType = "string" | "int" | "float" | "bool";
/** One value a setting may take, as the app offers it (DEV-257) — the stored `value` and what a person reads. */
interface SettingChoice {
    value: string;
    label: string;
}
/** Serialised system-setting row. A stored override sets `is_default` to false. */
interface SystemSettingRead {
    key: string;
    value: string;
    value_type: SystemSettingValueType;
    description: string | null;
    /** Human display name (the card title); the raw `key` drops to small info. Optional — when absent the
     *  `key` is the title (backward-compatible for apps that don't supply a label). */
    label?: string | null;
    /** Unit shown after the editor (e.g. "sekúnd", "€ / hod"). Optional; empty/absent → no suffix. */
    unit?: string | null;
    /** ISO-8601 timestamp of last edit; `null` when the value is a default. */
    updated_at: string | null;
    /** UUID of the user who last edited; `null` for defaults. */
    updated_by: string | null;
    /** Username of the last editor; `null` for defaults or a deleted editor. */
    updated_by_username: string | null;
    /** `true` when the value comes from the service-layer default. */
    is_default: boolean;
    /** DEV-257: the values the app offers (e.g. the groups of NEX Manager) — the editor is then a choice among them.
     *  An empty list = the app could not read its offer now; the setting cannot be changed until it can. Absent → the
     *  editor of its `value_type`. */
    choices?: SettingChoice[] | null;
}
/**
 * A system-settings category. Every setting whose `key` starts with one of
 * `prefixes` is grouped under it; keys matching no category fall into a trailing
 * "Ostatné" bucket so forward-compat additions stay visible.
 */
interface SettingsCategory {
    id: string;
    label: string;
    description: string;
    prefixes: string[];
}
/**
 * Which user fields a given app's `UserForm` renders. Apps differ (e.g. NEX
 * Ledger has no username/names/telegram), so the field set is injected.
 */
interface UserFieldSchema {
    /** Show the username field (disabled in edit mode for login stability). */
    username: boolean;
    /** Show the first-name + last-name fields. */
    names: boolean;
    /** Show the Telegram chat_id field. */
    telegram: boolean;
    /** Show the Email field. Optional — absent/`true` = shown + required (unchanged default);
     *  `false` = hidden + not required, for apps whose users have no email (login is by username). */
    email?: boolean;
    /** Minimum password length (mirrors the app's backend constraint). */
    passwordMinLength: number;
}
/**
 * Top-level kit config for `SettingsShell`. The app declares which tabs exist,
 * their (Slovak, overridable) labels, and an optional per-role visibility
 * predicate. A tab renders only when it is in `tabs` AND `tabVisibleForRole`
 * (when supplied) returns true.
 */
interface SettingsKitConfig {
    /** Enabled tabs, in display order (subset of the canonical ids). */
    tabs: SettingsTabId[];
    /** Slovak tab labels (app-overridable). Partial — the SettingsShell falls back to the built-in default
     *  for any tab an app does not override, so adding a new tab id never forces every app to supply it. */
    labels: Partial<Record<SettingsTabId, string>>;
    /** Optional capability predicate — hide a tab from a role entirely. */
    tabVisibleForRole?: (tab: SettingsTabId, role: string) => boolean;
}

interface SettingsShellProps {
    /** Tabs, labels + per-role visibility predicate. */
    config: SettingsKitConfig;
    /** The current user's (opaque) role — passed to `tabVisibleForRole`. */
    currentUserRole: string;
    /** Panel body for each enabled tab. */
    panels: Partial<Record<SettingsTabId, ReactNode>>;
    /** Page title in the header. Defaults to "Nastavenia". */
    title?: string;
    /** Optional right-aligned header slot (e.g. the app's "logged in as" badge —
     *  role coloring is an app concern, kept out of the role-agnostic kit). */
    headerRight?: ReactNode;
}
declare function SettingsShell({ config, currentUserRole, panels, title: titleProp, headerRight, }: SettingsShellProps): react.JSX.Element;

interface SystemSettingsPanelProps {
    settings: SystemSettingRead[];
    /** Display categories; keys matching none fall into a trailing "Ostatné" bucket. */
    categories: SettingsCategory[];
    /** Whether the current user may edit (else the panel is read-only). */
    canEdit: boolean;
    /** Persist one setting. Resolves with the updated row; rejects with an Error
     *  whose message is surfaced inline. */
    onSave: (key: string, value: string) => Promise<SystemSettingRead>;
    /** Initial load in flight. */
    loading?: boolean;
    /** Load error message (empty/undefined = none). */
    loadError?: string;
}
declare function SystemSettingsPanel({ settings, categories, canEdit, onSave, loading, loadError, }: SystemSettingsPanelProps): react.JSX.Element;

/**
 * AgentsPanel — per-role model + effort grid (NEX Studio CR-NS-040 behaviour),
 * rendered only where the app has agents. Role-agnostic: the roles, models and
 * effort levels are all injected, never hardcoded.
 *
 * `drafts` is the app-loaded baseline (a row per role id); the panel seeds its
 * editable grid from it and persists a row via `onSave(roleId, { model, effort })`
 * (resolve → ✓ flash; reject → the app surfaces the message via `saveErrors`).
 */
/** One role's draft selection. Empty string = "use the default". ``helperModel`` (optional) is the model
 * a role's dynamically-spawned helper agents run on — only meaningful for roles in
 * ``helperModelRoleIds`` (the doer that spawns helpers); absent/"" = the dispatch default. */
interface AgentDraft {
    model: string;
    effort: string;
    helperModel?: string;
}
interface AgentsPanelProps {
    roles: {
        id: string;
        label: string;
    }[];
    models: {
        id: string;
        label: string;
    }[];
    efforts: string[];
    /** App-loaded baseline per role id (stable after load). */
    drafts: Record<string, AgentDraft>;
    /** Persist one role's config. Resolve → flash; reject → app sets `saveErrors`. */
    onSave: (roleId: string, value: AgentDraft) => Promise<void>;
    /** Options for the optional per-role "helper model" selector (model IDs the spawned helpers may run on).
     * Omitted/empty → no helper-model selector is shown for any role. */
    helperModels?: {
        id: string;
        label: string;
    }[];
    /** Role ids that spawn dynamic helpers → show the helper-model selector (e.g. ["ai_agent"]). Other roles
     * never render it (the verifier does not spawn helpers). No-op unless ``helperModels`` is also given. */
    helperModelRoleIds?: string[];
    /** Initial load in flight. */
    loading?: boolean;
    /** Load error message (empty/undefined = none). */
    loadError?: string;
    /** Per-role save error messages, keyed by role id. */
    saveErrors?: Record<string, string>;
}
declare function AgentsPanel({ roles, models, efforts, drafts, onSave, helperModels, helperModelRoleIds, loading, loadError, saveErrors, }: AgentsPanelProps): react.JSX.Element;

declare const sk: {
    "common.actions": string;
    "common.cancel": string;
    "common.close": string;
    "common.delete": string;
    "common.edit": string;
    "common.loading": string;
    "common.no": string;
    "common.save": string;
    "common.saved": string;
    "common.saving": string;
    "common.working": string;
    "saveBar.invalid": string;
    "saveBar.unchanged": string;
    "common.yes": string;
    "dateInput.placeholder": string;
    "dateInput.pick": string;
    "dateInput.form": string;
    "dateInput.day": string;
    "dateInput.early": string;
    "dateInput.late": string;
    "account.changePassword": string;
    "account.currentPassword": string;
    "account.details": string;
    "account.emailRequired": string;
    "account.language": string;
    "account.languageFailed": string;
    "account.languageHint": string;
    "account.passwordChanged": string;
    "account.passwordFailed": string;
    "account.passwordTitle": string;
    "account.repeatPassword": string;
    "account.saved": string;
    "account.saveFailed": string;
    "account.telegramHowTo": string;
    "account.telegramPlaceholder": string;
    "account.telegramSending": string;
    "account.telegramTest": string;
    "account.telegramTestFailed": string;
    "agents.default": string;
    "agents.description": string;
    "agents.effort": string;
    "agents.effort.low": string;
    "agents.effort.medium": string;
    "agents.effort.high": string;
    "agents.effort.xhigh": string;
    "agents.effort.max": string;
    "agents.helperDefault": string;
    "agents.helperHint": string;
    "agents.helperModel": string;
    "agents.model": string;
    "agents.title": string;
    "api.requestFailed": string;
    "code.copied": string;
    "code.copy": string;
    "login.email": string;
    "login.failed": string;
    "login.loading": string;
    "login.password": string;
    "login.submit": string;
    "login.username": string;
    "password.minPlaceholder": {
        one: string;
        few: string;
        other: string;
    };
    "password.mismatch": string;
    "password.new": string;
    "password.show": string;
    "password.hide": string;
    "password.showNamed": string;
    "password.hideNamed": string;
    "password.tooShort": {
        one: string;
        few: string;
        other: string;
    };
    "password.tooShortCount": {
        one: string;
        few: string;
        other: string;
    };
    "resize.hint": string;
    "sessions.clearFilter": string;
    "sessions.col.created": string;
    "sessions.col.id": string;
    "sessions.col.lastSeen": string;
    "sessions.col.tokenVersion": string;
    "sessions.col.user": string;
    "sessions.confirmRevoke": string;
    "sessions.description": string;
    "sessions.filteredBy": string;
    "sessions.none": string;
    "sessions.revoke": string;
    "sessions.revokeFailed": string;
    "sessions.revokeFailedBecause": string;
    "sessions.title": string;
    "settings.tab.account": string;
    "settings.tab.agents": string;
    "settings.tab.sessions": string;
    "settings.tab.system": string;
    "settings.tab.users": string;
    "settings.tab.web": string;
    "settings.tab.guide": string;
    "settings.title": string;
    "sidebar.closeMenu": string;
    "sidebar.collapse": string;
    "sidebar.expand": string;
    "sidebar.width": string;
    "system.appliesSoon": string;
    "system.changed": string;
    "system.changedCount": string;
    "system.stateChanged": string;
    "system.stateDefault": string;
    "system.stateError": string;
    "system.stateUnsaved": string;
    "system.choicesUnavailable": string;
    "system.defaultValue": string;
    "system.description": string;
    "system.noPermission": string;
    "system.notChosen": string;
    "system.notOffered": string;
    "system.otherCategory": string;
    "system.readOnlyHint": string;
    "system.title": string;
    "system.unknownError": string;
    "table.empty": string;
    "theme.dark": string;
    "theme.failed": string;
    "theme.hint": string;
    "theme.label": string;
    "theme.light": string;
    "theme.toDark": string;
    "theme.toLight": string;
    "theme.sede": string;
    "theme.ostre": string;
    "updates.none": string;
    "updates.subtitle": string;
    "updates.subtitleFor": string;
    "updates.title": string;
    "user.active": string;
    "user.email": string;
    "user.emailRequired": string;
    "user.firstName": string;
    "user.lastName": string;
    "user.logout": string;
    "user.role": string;
    "user.telegram": string;
    "user.username": string;
    "userForm.create": string;
    "userForm.createTitle": string;
    "userForm.creating": string;
    "userForm.editTitle": string;
    "userForm.emailPlaceholder": string;
    "userForm.firstNamePlaceholder": string;
    "userForm.lastNamePlaceholder": string;
    "userForm.passwordKeep": string;
    "userForm.passwordRequired": string;
    "userForm.telegramPlaceholder": string;
    "userForm.usernameFixed": string;
    "userForm.usernamePlaceholder": string;
    "users.activate": string;
    "users.active": string;
    "users.allRoles": string;
    "users.anyState": string;
    "users.col.language": string;
    "users.col.name": string;
    "users.col.state": string;
    "users.confirmDelete": string;
    "users.count": {
        one: string;
        few: string;
        other: string;
    };
    "users.createFailed": string;
    "users.createFailedBecause": string;
    "users.deactivate": string;
    "users.deleteFailed": string;
    "users.deleteFailedBecause": string;
    "users.inactive": string;
    "users.new": string;
    "users.none": string;
    "users.onlyActive": string;
    "users.onlyInactive": string;
    "users.saveFailed": string;
    "users.saveFailedBecause": string;
    "users.title": string;
};
type MessageKey = keyof typeof sk;

/** A message — one text, or its plural forms by the language's plural category (Intl.PluralRules; DEV-393). */
type Message = string | {
    one?: string;
    few?: string;
    many?: string;
    other: string;
};

/** A language a catalog exists for. */
type Language = "sk" | "hu" | "en";
/** Every language the library speaks: its code, its own name (as its speakers write it) and its locale. */
declare const LANGUAGES: readonly {
    code: Language;
    name: string;
    locale: string;
}[];
/** The language of a person who has not chosen one, and of an app that says nothing. */
declare const DEFAULT_LANGUAGE: Language;
/** An app's own texts, per language — merged over the library's (the app's key wins). */
type AppMessages = Partial<Record<Language, Record<string, Message>>>;
/** Parameters a message fills in: ``{name}`` in the text; ``count`` also picks a plural form. */
type MessageParams = Record<string, string | number>;
/** Translate a key — the library's ``MessageKey`` or an app's own key. */
type Translate = (key: MessageKey | (string & {}), params?: MessageParams) => string;
/** Whether ``value`` names a language the library speaks. */
declare function isLanguage(value: unknown): value is Language;
/** The locale of a language (for Intl dates and numbers). */
declare function localeOf(language: Language): string;
/** A translator for one language — the app's messages over the library's, then Slovak, then the key itself. */
declare function createTranslator(language: Language, messages?: AppMessages): Translate;
/** The translator of the language the app last told the library (Slovak before any provider rendered). */
declare function currentTranslator(): Translate;
/** The language the app last told the library — what the API client tells the server (Accept-Language). */
declare function currentLanguage(): Language;
interface I18nProviderProps {
    /** The person's language; an unknown value falls back to Slovak. */
    language: Language | string | null | undefined;
    /** The app's own texts, per language. */
    messages?: AppMessages;
    children: ReactNode;
}
/** Tell every component under it the person's language (and the app's own texts). */
declare function I18nProvider({ language, messages, children }: I18nProviderProps): react.JSX.Element;
/** The translator of the current language. */
declare function useT(): Translate;
/** The current language and its locale. */
declare function useLanguage(): {
    language: Language;
    locale: string;
};
/** A date with its time, as the language writes it. */
declare function formatDateTime(value: Date | string | number, locale: string): string;

/** Collected form values handed to the parent on submit. */
interface UserFormData {
    username: string;
    email: string;
    /** Create: required. Edit: empty string = keep current. */
    password: string;
    /** Opaque per-app role identifier (one of `roleOptions[].value`). */
    role: string;
    first_name: string;
    last_name: string;
    /** Telegram chat_id for agent notifications. */
    telegram_chat_id: string;
    is_active: boolean;
    /** DEV-415 — the language the admin chose for the person; absent when it was not changed, so a person who never
     *  chose one keeps following the installation's. */
    language?: Language;
}
interface UserFormProps {
    mode: "create" | "edit";
    /** Required in edit mode — values pre-fill the form. */
    initial?: UserRead;
    /** Role options for the role `<select>` (app-supplied; no role literals here). */
    roleOptions: {
        value: string;
        label: string;
    }[];
    /** Which fields to render + the password min length (app-specific). */
    fieldSchema: UserFieldSchema;
    /** Disables all inputs + submit button. Driven by the parent's in-flight call. */
    submitting: boolean;
    /** Backend error message to display below the title. Empty = hidden. */
    error: string;
    /** Called with the collected form data on submit. The parent maps it to the
     *  right API calls (create vs patch + change-password). */
    onSubmit: (data: UserFormData) => Promise<void> | void;
    /** Optional cancel handler — when supplied a "Zrušiť" button is rendered. */
    onCancel?: () => void;
    /** DEV-415 — the app's languages (its manifest, main first); with more than one the form offers the person's. */
    languages?: readonly Language[];
    /** The language of a person who chose none — the installation's; without it the app's first. */
    defaultLanguage?: Language;
    /** DEV-439 — an eye at the password that shows what is typed. The admin's own account has it; another person's
     *  account has none — the admin only gives them a new initial password. */
    revealPassword?: boolean;
}
/** The language the person speaks now: their own choice when the app speaks it, else the installation's, else the
 *  app's first. */
declare function personLanguage(user: Pick<UserRead, "language"> | undefined, languages: readonly Language[], defaultLanguage?: Language): Language;
/** What the form reports about the language: the admin's choice only when it differs from where the person stood. */
declare function languageToReport(start: Language, chosen: Language): Language | undefined;
declare function UserForm({ mode, initial, roleOptions, fieldSchema, submitting, error, onSubmit, onCancel, languages, defaultLanguage, revealPassword, }: UserFormProps): react.JSX.Element;

interface UsersPanelProps {
    users: UserRead[];
    /** Role options for the filter + the create/edit form (no role literals here). */
    roleOptions: {
        value: string;
        label: string;
    }[];
    /** Whether the current user may create/edit/delete/toggle (else read-only). */
    canManage: boolean;
    /** Field set + password rule for the embedded UserForm. */
    fieldSchema: UserFieldSchema;
    /** Create a user. Reject with an Error to surface the message inline. */
    onCreate: (data: UserFormData) => Promise<void>;
    /** Patch profile fields (password is handled via `onChangePassword`). */
    onUpdate: (id: string, data: UserFormData) => Promise<void>;
    /** Delete a user. Reject (e.g. 409 FK conflict) surfaces a "deaktivovať" hint. */
    onDelete: (id: string) => Promise<void>;
    /** Set a person's password (called after `onUpdate` when a new one was typed) — also the admin's own; what it
     *  means (another's initial password, one's own regular one) is the server's to decide (DEV-439). */
    onChangePassword: (id: string, password: string) => Promise<void>;
    /** Flip `is_active`. */
    onToggleActive: (user: UserRead) => Promise<void>;
    /** Optional role→className for the role cell (app supplies the palette). */
    roleClass?: (role: string) => string;
    /** The app's own actions for one person (NEX Manager: „Prístupy“), first in the Akcie cell — also for a viewer who
     *  may not manage people: the app decides what it shows to whom (DEV-293). */
    rowActions?: (user: UserRead) => ReactNode;
    /** DEV-415 — the app's languages (its manifest, main first). With more than one the list shows each person's language
     *  and the form lets the admin change it. */
    languages?: readonly Language[];
    /** The language of a person who chose none — the installation's; without it the app's first. */
    defaultLanguage?: Language;
    /** DEV-439 — the signed-in person. Their own row offers no delete and no deactivation (the server refuses both), and
     *  their own password field has the eye that shows what they type. */
    currentUserId?: string;
    /** DEV-439 — whether a person may be deleted at all; the row offers no delete where it returns false (the template:
     *  never the app's admin). Without it anyone but the signed-in person. */
    mayDelete?: (user: UserRead) => boolean;
}
declare function UsersPanel({ users, roleOptions, canManage, fieldSchema, onCreate, onUpdate, onDelete, onChangePassword, onToggleActive, roleClass, rowActions, languages, defaultLanguage, currentUserId, mayDelete, }: UsersPanelProps): react.JSX.Element;

/** What the panel says when saving the profile was refused — the server's own sentence, or its general one (DEV-309)
 *  in the person's language (DEV-393). */
declare function accountRefusal(err: unknown, t?: Translate): string;
/** What the panel says when changing the password was refused — the server's own sentence („Súčasné heslo je
 *  nesprávne.“, „Nové heslo musí byť iné ako súčasné.“), or a general one that guesses no reason (DEV-309). */
declare function passwordRefusal(err: unknown, t?: Translate): string;
interface MyAccountUser {
    username: string;
    /** Opaque per-app role id (the kit never compares against literals — the app passes `roleLabel`). */
    role: string;
    email?: string | null;
    first_name?: string | null;
    last_name?: string | null;
    telegram_chat_id?: string | null;
}
interface MyAccountPanelProps {
    /** The current (logged-in) user. */
    user: MyAccountUser;
    /** Display label for `user.role`, in the person's language (role-agnostic kit — the app owns role naming). */
    roleLabel: string;
    /** Persist the safe profile fields. The app maps this to PATCH /me. A rejection surfaces as the error — the
     *  server's own sentence when the rejection is an `ApiError` carrying one (v0.32.0), else a general one. */
    onSaveProfile: (data: {
        email: string;
        first_name: string;
        last_name: string;
        telegram_chat_id: string;
    }) => Promise<void>;
    /** Change own password (current-password verification is the app's concern). Rejection → error, with the
     *  server's own sentence when it carries one (v0.32.0). Without `askCurrentPassword` the first argument is "". */
    onChangePassword: (currentPassword: string, newPassword: string) => Promise<void>;
    /** DEV-439 — `false` for an app whose server changes the signed-in person's password without the current one (the
     *  app template): the field is left out. Default `true`, as the cockpit and NEX Manager ask for it. */
    askCurrentPassword?: boolean;
    /** Optional (v0.15.2) — send a TEST Telegram to the saved chat_id + report the outcome, so the user can
     *  confirm notifications actually reach them (a silent fail is otherwise invisible). When supplied, a
     *  "Poslať test" button + a short how-to appear under the Telegram field. */
    onTestTelegram?: () => Promise<{
        ok: boolean;
        detail: string;
    }>;
    /** Minimum new-password length (mirrors the app's backend constraint). Default 5. */
    passwordMinLength?: number;
    /** v0.26.0 (DEV-251) — `false` for an app that sends nothing to Telegram: the field and its test are left out and
     *  `onSaveProfile` passes the stored chat_id back unchanged. Default `true`, as the cockpit has it. */
    telegram?: boolean;
    /** DEV-393 — the languages the app offers; with more than one and `onLanguageChange`, the panel lets the person
     *  choose theirs. */
    languages?: readonly Language[];
    /** The person's language now. */
    language?: Language;
    /** Keep the person's choice (the app stores it with the person and re-renders in it). A rejection surfaces as the
     *  server's own sentence, else a general one. */
    onLanguageChange?: (language: Language) => Promise<void> | void;
    /** v0.47.0 (DEV-642) — the person's colour theme now (a word the app kept; unknown reads as „Šedé“). */
    theme?: string | null;
    /** Keep the person's theme; with it the panel offers the choice (the same one as beside the light/dark switch in the
     *  top bar). A rejection surfaces as the server's own sentence, else a general one. */
    onThemeChange?: (theme: ThemeId) => Promise<void> | void;
}
declare function MyAccountPanel({ user, roleLabel, onSaveProfile, onChangePassword, onTestTelegram, passwordMinLength, telegram: showTelegram, languages, language, onLanguageChange, theme, onThemeChange, askCurrentPassword, }: MyAccountPanelProps): react.JSX.Element;

interface SessionsPanelProps {
    sessions: UserSessionRead[];
    /** Resolve a user id to a display name (falls back to the id). */
    resolveUsername?: (userId: string) => string;
    /** Whether the current user may revoke sessions. */
    canRevoke: boolean;
    /** Revoke (delete) a session. Reject with an Error to surface the message. */
    onRevoke: (id: string) => Promise<void>;
    /** Initial load in flight. */
    loading?: boolean;
    /** Load error message (empty/undefined = none). */
    loadError?: string;
    /** App-controlled user filter; the panel also filters rows by it. */
    filterUserId?: string;
    /** Clear/change the user filter. */
    onFilterChange?: (userId: string) => void;
    /** v0.28.0 (DEV-252) — the sentence under the heading; the app says what ending a session does there. */
    description?: string;
}
declare function SessionsPanel({ sessions, resolveUsername, canRevoke, onRevoke, loading, loadError, filterUserId, onFilterChange, description, }: SessionsPanelProps): react.JSX.Element;

/**
 * A window NEX Manager launched opens where the user left it last time (DEV-142).
 *
 * NEX Manager opens every app in a window of its own, always 1400×900, and cannot see the window afterwards: it lives
 * on the app's address and NEX Manager deliberately drops the link to it (`opener = null`). On 19.10.2026 the Director
 * maximised NEX Inbox and found it small again on every launch. So the app remembers its own window — position and
 * size, in its own browser storage — and puts the window back there when it starts.
 *
 * Only in a window NEX Manager opened: its name starts with `nexlaunch_` (NEX Manager names it so it can bring it to
 * the front). A tab, or a window opened from NEX Genesis, is never moved. "Maximised" itself cannot be set by a web
 * page; a window left maximised comes back filling the whole available screen.
 */
/** The name NEX Manager gives the windows it launches: `nexlaunch_<slug>`. */
declare const LAUNCH_WINDOW_PREFIX = "nexlaunch_";
/** Where the app keeps its window — one entry per app, since browser storage is per address. */
declare const LAUNCH_WINDOW_STORAGE_KEY = "nex-shared:launch-window";
/** How long the window must stay still before its new size is written down. */
declare const LAUNCH_WINDOW_SAVE_DELAY_MS = 500;
interface WindowPlacement {
    left: number;
    top: number;
    width: number;
    height: number;
}
/** What of the browser window this needs — a plain object in tests. */
interface LaunchWindow {
    name: string;
    screenX: number;
    screenY: number;
    outerWidth: number;
    outerHeight: number;
    screen: {
        availWidth: number;
        availHeight: number;
        availLeft?: number;
        availTop?: number;
    };
    moveTo(x: number, y: number): void;
    resizeTo(width: number, height: number): void;
    addEventListener(type: "resize" | "pagehide", listener: () => void): void;
    removeEventListener(type: "resize" | "pagehide", listener: () => void): void;
    setTimeout(handler: () => void, timeout: number): number;
    clearTimeout(id: number | undefined): void;
}
/** What of the browser storage this needs. */
interface PlacementStorage {
    getItem(key: string): string | null;
    setItem(key: string, value: string): void;
}
/**
 * Put a window NEX Manager launched where it was left, and from now on remember where it is left.
 * Returns the function that stops remembering. Never throws: a browser that refuses to move the window, or storage
 * that cannot be read (a private window), only means the window stays as NEX Manager opened it.
 *
 * Once per window: the frame of the app template turns it on for every app (nex-app-kit, DEV-341) and an app may call
 * it itself too (NEX Inbox, DEV-142) — a second call returns the same stop and neither moves the window nor listens
 * twice.
 */
declare function rememberLaunchWindow(win?: LaunchWindow, storage?: PlacementStorage | null): () => void;
/** A placement that fits on the screen the window is on now — a screen may be smaller than the one it was left on. */
declare function fitToScreen(placement: WindowPlacement, screen: LaunchWindow["screen"]): WindowPlacement;

interface SaveBarProps {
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
    /**
     * Why Uložiť cannot be used now, in the app's words („Vyplňte meno.“) — the greyed Uložiť says it on hover instead of
     * the library's own sentence. DEV-1296 — 31.12.2026 NEX HelpDesk 1.2.1 gave the reason around the bar and the
     * library's „Zatiaľ ste nič nezmenili.“ on the button covered it.
     */
    blockedReason?: string;
    className?: string;
}
declare function SaveBar({ dirty, saving, invalid, onSave, onCancel, inDialog, error, saveLabel, blockedReason, className, }: SaveBarProps): react.JSX.Element;

/** How long the notice stays. */
declare const SAVED_NOTICE_MS = 3000;
/** Tell the person it was saved: „✓ Uložené“ (or `text`) at the top right for a moment. A new one replaces the last. */
declare function announceSaved(text?: string): void;
declare function SavedNotice(): react.JSX.Element;

/** Something in the form differs from what is saved — compared by value; the order of an object's fields does not
 *  matter, the order of a list does. */
declare function hasChanges(saved: unknown, draft: unknown): boolean;

export { type AgentDraft, AgentsPanel, type AgentsPanelProps, type ApiClient, type ApiClientConfig, ApiError, type ApiErrorEnvelope, type AppMessages, AppShell, type AppShellProps, type AuthConfig, type AuthMode, type AuthModule, Badge, type BadgeProps, type BadgeVariant, Brand, type BrandProps, Button, type ButtonProps, type ButtonSize, type ButtonVariant, Card, type CardProps, CodeBlock, type CodeBlockProps, CompactRowsContext, ConfirmInline, type ConfirmInlineProps, DEFAULT_LANGUAGE, DEFAULT_THEME, DataTable, type DataTableAlign, type DataTableColumn, type DataTableProps, DateInput, type DateInputProps, type DateProblem, type DateRead, DensityContext, type FieldWidth, FormActions, type FormActionsProps, FormField, type FormFieldProps, FormGrid, type FormGridProps, Header, type HeaderProps, type HttpMethod, I18nProvider, type I18nProviderProps, IconButton, type IconButtonProps, Input, type InputProps, LANGUAGES, LAUNCH_WINDOW_PREFIX, LAUNCH_WINDOW_SAVE_DELAY_MS, LAUNCH_WINDOW_STORAGE_KEY, type Language, type LaunchWindow, type LoginAuthModule, type LoginAuthState, type LoginCreds, LoginForm, type LoginFormProps, type Message, type MessageKey, type MessageParams, MyAccountPanel, type MyAccountPanelProps, type MyAccountUser, NavIcon, type NavIconProps, NavItem, type NavItemProps, Page, type PageProps, type PageWidth, PasswordInput, type PasswordInputProps, type PlacementStorage, ProgressBar, type ProgressBarProps, ProtectedRoute, type ProtectedRouteProps, type ReleaseNote, ReleaseNotes, type ReleaseNotesProps, type RequestOptions, ResizeHandle, type ResizeHandleProps, type RowActionProps, RowDeleteButton, RowEditButton, SAVED_NOTICE_MS, SIDEBAR_DEFAULT_WIDTH, SIDEBAR_WIDTH_KEY_PREFIX, SaveBar, type SaveBarProps, SavedNotice, SectionDivider, SectionLabel, type SectionLabelProps, Select, type SelectProps, type ServerChange, SessionsPanel, type SessionsPanelProps, type SettingChoice, type SettingsCategory, type SettingsKitConfig, SettingsShell, type SettingsShellProps, type SettingsTabId, ShellContext, type ShellState, Sidebar, type SidebarProps, StatusBadge, type StatusBadgeProps, type StatusBadgeStatus, type SystemSettingRead, type SystemSettingValueType, SystemSettingsPanel, type SystemSettingsPanelProps, THEMES, type ThemeId, type ThemeOption, ThemePicker, type ThemePickerProps, ThemeToggle, type ThemeToggleProps, type TokenLaunchAuthModule, type TokenLaunchAuthState, type Translate, UserCard, type UserCardProps, type UserFieldSchema, UserForm, type UserFormData, type UserFormProps, type UserRead, type UserSessionRead, UsersPanel, type UsersPanelProps, WIDE_SCREEN_QUERY, type WindowPlacement, accountRefusal, announceSaved, applyTheme, createApiClient, createAuthStore, createTranslator, currentLanguage, currentTranslator, fieldWidthClass, fitToScreen, formatDateInput, formatDateTime, hasChanges, inputWidth, isLanguage, languageToReport, localeOf, onServerChange, parseDateInput, passwordRefusal, personLanguage, readRememberedWidth, refusalSentence, registerAuthCallback, rememberLaunchWindow, rememberWidth, themeOf, useCompactRows, useDense, useLanguage, useRememberedSidebarWidth, useShell, useT, useWideScreen };
