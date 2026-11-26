// DEV-520 — whether a form holds something that is not saved: Uložiť and Zrušiť are active only then.

/** Something in the form differs from what is saved — compared by value; the order of an object's fields does not
 *  matter, the order of a list does. */
export function hasChanges(saved: unknown, draft: unknown): boolean {
  return stable(saved) !== stable(draft);
}

function stable(value: unknown): string {
  return JSON.stringify(value, (_key, inner: unknown) =>
    inner && typeof inner === "object" && !Array.isArray(inner)
      ? Object.fromEntries(Object.entries(inner as Record<string, unknown>).sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0)))
      : inner,
  ) ?? "";
}
