import type { ReactNode } from "react";
import { useCollapsed } from "./CollapseContext";
import { useCompactRows, useDense } from "./DensityContext";
import { useShell } from "./ShellContext";

export interface NavItemProps {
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
export function NavItem({
  icon,
  label,
  active,
  disabled,
  disabledTitle,
  hint,
  badge,
  badgeLabel,
  badgeTone = "attention",
  count,
  onClick,
  href,
}: NavItemProps) {
  const collapsed = useCollapsed();
  const dense = useDense();
  const compact = useCompactRows();
  // In the drawer of a narrow screen, choosing an entry also closes the drawer — the chosen page is underneath it.
  const { closeMenu } = useShell();
  const choose = () => {
    onClick?.();
    closeMenu();
  };

  // A FIXED 35px row (Director, 2026-07-27), not vertical padding. Padding gave an unpredictable
  // height: the emoji nav glyph renders taller than its `leading-none` line box, so the flex row grew
  // to ~47px at py-2 and ~40px at py-1.5 — never the value the padding implied. An explicit height
  // with `items-center` pins the row regardless of glyph metrics, and apps keep gaining nav entries,
  // so the rail must stop scrolling. v0.21.0: 28px in a dense sidebar (on a touch screen still at least 24px, v0.56.0);
  // v0.34.0: 26px when the dense sidebar asks for compact rows (DEV-318).
  const height = dense ? (compact ? "h-[26px]" : "h-7") : "h-[35px]";
  const base = `flex items-center gap-2.5 ${height} rounded-lg text-sm transition-colors w-full`;
  const px = collapsed ? "px-0 justify-center" : "px-3";
  const color = disabled
    ? "text-[var(--color-text-muted)] opacity-40 cursor-not-allowed"
    : active
      ? "bg-primary-600/10 text-[var(--color-accent-text)]"
      : "text-[var(--color-text-secondary)] hover:bg-[var(--color-surface-hover)] hover:text-[var(--color-text-primary)]";

  // DEV-563: with a hint the hover names the entry and says what it is for — on the whole row and on the label alike, so
  // the label's own title (the full name of a cut label) never hides the sentence.
  const named = hint ? `${label} — ${hint}` : label;
  const tooltip = disabled ? (disabledTitle ?? label) : hint || collapsed ? named : undefined;
  const className = `${base} ${px} ${color} relative`;

  const inner = (
    <>
      {icon}
      {/* DEV-242: one line in a fixed-height row — a long label is cut with an ellipsis and named in full on hover;
          wrapped, it overflowed the row and centred itself („Uchovávanie a odstraňovanie (3)“, NEX Knowledge). */}
      {!collapsed && (
        <span className="min-w-0 truncate" title={disabled ? undefined : named}>
          {label}
        </span>
      )}
      {!collapsed && count != null && count > 0 && <span className="shrink-0 tabular-nums">({count})</span>}
      {badge && (
        <span
          aria-label={badgeLabel}
          data-tone={badgeTone}
          className={`${collapsed ? "absolute right-1 top-1" : "ml-auto"} h-2 w-2 rounded-full ${
            badgeTone === "danger" ? "bg-[var(--color-status-error)]" : "bg-[var(--color-status-in-design)]"
          }`}
        />
      )}
    </>
  );

  if (href && !disabled) {
    return (
      <a className={className} href={href} title={tooltip} onClick={choose}>
        {inner}
      </a>
    );
  }

  const handleClick = () => {
    if (disabled) return;
    choose();
  };

  return (
    <button type="button" className={className} onClick={handleClick} disabled={disabled} title={tooltip}>
      {inner}
    </button>
  );
}
