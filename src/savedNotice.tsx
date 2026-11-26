// DEV-520 — „✓ Uložené“ at the top right of the screen, green, gone by itself: the one place an app tells a person that
// what they did was saved. 26.11.2026 NEX HelpDesk showed „Uložené.“ by the Save button even after a change that was
// not saved; the Director: „Informáciu o tom že záznam bol uložený vypíšme v pravo hore zelenou farbou a fajkou pred
// textom.“ AppShell hosts it, so every app on the shell has the place.
import { useSyncExternalStore } from "react";

import { useT } from "./i18n";

/** How long the notice stays. */
export const SAVED_NOTICE_MS = 3000;

let shown: { text: string | null } | null = null;
let timer: ReturnType<typeof setTimeout> | undefined;
const listeners = new Set<() => void>();

function changed(): void {
  for (const listener of listeners) listener();
}

/** Tell the person it was saved: „✓ Uložené“ (or `text`) at the top right for a moment. A new one replaces the last. */
export function announceSaved(text?: string): void {
  shown = { text: text ?? null };
  if (timer) clearTimeout(timer);
  timer = setTimeout(() => {
    shown = null;
    timer = undefined;
    changed();
  }, SAVED_NOTICE_MS);
  changed();
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

const current = () => shown;

export function SavedNotice() {
  const t = useT();
  const notice = useSyncExternalStore(subscribe, current, current);
  return (
    // A live region that is always there, so a screen reader hears the notice — but with no role: an app's own
    // „status“ stays the only one (nex-app-kit 0.22.0: its tests found two).
    <div aria-live="polite" aria-atomic="true" className="pointer-events-none fixed top-4 right-4 z-50">
      {notice && (
        <div className="flex items-center gap-2 rounded-lg border border-[var(--color-status-success)] bg-[var(--color-state-success-bg)] px-4 py-2 text-sm font-medium text-[var(--color-state-success-fg)] shadow-lg">
          <span aria-hidden="true">✓</span>
          <span>{notice.text ?? t("common.saved")}</span>
        </div>
      )}
    </div>
  );
}
