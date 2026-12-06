import { useDense } from "./DensityContext";

export interface BrandProps {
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
export function Brand({ initials, name, version, squareClassName = "bg-primary-600" }: BrandProps) {
  // v0.21.0: in a dense sidebar a smaller square and the name on one line (the whole name on hover) — the block is
  // two lines high instead of three.
  const dense = useDense();
  return (
    <>
      <div
        className={`${dense ? "w-7 h-7 text-xs" : "w-8 h-8 text-sm"} rounded-lg ${squareClassName} flex items-center justify-center text-white font-black shrink-0`}
      >
        {initials}
      </div>
      {/* The product name is pinned to 14px, NOT `text-sm`: the rail has a fixed width, so when an app
          raises its base type scale the name starts WRAPPING to two lines — which pushes the whole nav
          down and can put the tail of the menu behind a scrollbar (seen in NEX Studio Visual v4.0.70,
          text-sm 14px→15px). Brand is fixed chrome; it must not track body text. */}
        <div className="flex-1 min-w-0">
        <div
          className={`text-[14px] font-bold text-[var(--color-text-primary)] leading-tight ${dense ? "truncate" : ""}`}
          title={dense ? name : undefined}
        >
          {name}
        </div>
        {version != null && version !== "" && (
          // Indigo (brand-tinted) version line — the NEX Studio vzor (primary-400,
          // resolves in both light & dark). All apps converge on this, not Inbox's violet.
          <div className={`text-[10px] text-role-version font-mono ${dense ? "truncate" : ""}`} title={dense ? version : undefined}>
            {version}
          </div>
        )}
      </div>
    </>
  );
}
