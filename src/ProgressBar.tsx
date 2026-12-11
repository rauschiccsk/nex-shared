import type { ReactNode } from "react";

/**
 * The one progress bar of NEX Studio Visual and the apps it builds (DEV-730): a line above it — what is done on the
 * left, the percentage on the right — and the fill below, green (the fill shows completed progress, and green = done);
 * a failed work turns it red. Until 11.12.2026 the bar lived in the cockpit alone (DEV-649 — the Director, 06.12.2026:
 * „indikátor by som chcel mať zelenou farbou a s percentami“); the apps' background work drew its own, in the accent and
 * without a percentage. The Director, 11.12.2026: „…indikátor by som chcel zelenou farbou a s percentami ako už máme
 * vo viacerých miestach“.
 */
export interface ProgressBarProps {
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

export function ProgressBar({ percent, label, name, failed = false, fillTestId }: ProgressBarProps) {
  const value = Math.max(0, Math.min(100, Math.round(percent)));
  const fill = failed
    ? "bg-[var(--color-status-error)]"
    : "bg-gradient-to-r from-[var(--color-status-success)] to-[var(--color-state-success-fg)]";
  return (
    <div>
      <div className="mb-1.5 flex items-baseline justify-between gap-2 text-[11px]">
        <span className="min-w-0 text-[var(--color-text-secondary)]">{label}</span>
        <span className="font-semibold tabular-nums text-[var(--color-text-primary)]">{value} %</span>
      </div>
      <div
        role="progressbar"
        aria-label={name}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={value}
        aria-valuetext={`${value} %`}
        className="h-2 w-full overflow-hidden rounded-full bg-[var(--color-surface-hover)]"
      >
        <div
          data-testid={fillTestId}
          data-fill={failed ? "failed" : "done"}
          className={`h-full rounded-full ${fill} transition-[width] duration-500 ease-out`}
          style={{ width: `${value}%` }}
        />
      </div>
    </div>
  );
}
