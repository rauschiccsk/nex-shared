/**
 * SystemSettingsPanel — runtime-mutable system settings grouped into injected
 * categories, with per-row draft/save/flash/error state OWNED BY THE PANEL
 * (CR-NS-078). The value_type→input mapping (string|int|float|bool) lives here.
 *
 * The app owns data + IO: it loads `settings`, gates editing via `canEdit`, and
 * persists through `onSave(key, value)` which resolves with the updated row (the
 * app should also merge that row back into its `settings` list so the row's
 * "Uložené" baseline + override metadata stay current).
 *
 * DEV-678 — the state of every setting in colour and word (default, changed, unsaved, error) from the theme's tokens, a
 * coloured head of each category with the count changed, no value type, the variable once and small. DEV-679 — the
 * categories are tabs (when more than one has settings), each with its count and a mark for an unsaved edit or an
 * error; the tab chosen is in the address (`?kategoria=`), so a link opens it. Director 08.12.2026: „Nastavenia v každej
 * aplikácie sú neprehladné, monolitné, nepoužívajú žiadné farby…“ — „…aby boli tie systémové parametre rozdelené do
 * kariet.“
 */

import { useEffect, useMemo, useState } from "react";
import type { SettingsCategory, SystemSettingRead, SystemSettingValueType } from "./settings-types";
import { formatDateTime, useLanguage, useT } from "./i18n";
import { announceSaved } from "./savedNotice";

export interface SystemSettingsPanelProps {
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

function inputTypeFor(valueType: SystemSettingValueType): "number" | "checkbox" | "text" {
  if (valueType === "int" || valueType === "float") return "number";
  if (valueType === "bool") return "checkbox";
  return "text";
}

/** Settings no category claims — named in the person's language where it is drawn (DEV-393). */
const OTHER_CATEGORY: SettingsCategory = {
  id: "other",
  label: "",
  description: "",
  prefixes: [],
};

/** DEV-678 — the state of one setting, worst first. */
type RowState = "error" | "unsaved" | "changed" | "default";

const STATE_STYLE: Record<RowState, { edge: string; badge: string }> = {
  error: {
    edge: "border-l-[var(--color-state-error-fg)]",
    badge: "bg-[var(--color-state-error-bg)] text-[var(--color-state-error-fg)]",
  },
  unsaved: {
    edge: "border-l-[var(--color-state-warning-fg)]",
    badge: "bg-[var(--color-state-warning-bg)] text-[var(--color-state-warning-fg)]",
  },
  // DEV-726 — a changed setting in green: „…všetko funguje, len farebné označenie je fialové, chcel by som aby to bolo
  // zelené.“ (the Director, 11.12.2026, NEX Inbox 2.1.0). The accent stays for actions and the category's heading.
  changed: {
    edge: "border-l-[var(--color-state-success-fg)]",
    badge: "bg-[var(--color-state-success-bg)] text-[var(--color-state-success-fg)]",
  },
  default: {
    edge: "border-l-[var(--color-border-default)]",
    badge: "bg-[var(--color-state-muted-bg,var(--color-surface))] text-[var(--color-state-muted-fg,var(--color-text-muted))]",
  },
};

/** DEV-679 — the tab in the address: `?kategoria=<id>`; nothing outside a browser. */
const TAB_PARAM = "kategoria";

function tabInAddress(): string | null {
  if (typeof window === "undefined") return null;
  return new URLSearchParams(window.location.search).get(TAB_PARAM);
}

function putTabInAddress(id: string): void {
  if (typeof window === "undefined") return;
  const url = new URL(window.location.href);
  url.searchParams.set(TAB_PARAM, id);
  window.history.replaceState(window.history.state, "", url.toString());
}

export function SystemSettingsPanel({
  settings,
  categories,
  canEdit,
  onSave,
  loading = false,
  loadError = "",
}: SystemSettingsPanelProps) {
  const t = useT();
  const { locale } = useLanguage();
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  const [savingKey, setSavingKey] = useState<string | null>(null);
  const [saveErrors, setSaveErrors] = useState<Record<string, string>>({});
  // DEV-520: what was saved here, until the app hands over new settings — Uložiť and Zrušiť go quiet at once.
  const [savedNow, setSavedNow] = useState<Record<string, string>>({});

  // Seed a draft for every key we haven't seen yet — without clobbering an
  // in-progress edit on another row when `settings` updates after a save.
  useEffect(() => {
    setSavedNow({});
    setDrafts((prev) => {
      const next = { ...prev };
      for (const s of settings) if (!(s.key in next)) next[s.key] = s.value;
      return next;
    });
  }, [settings]);

  function classifyKey(key: string): string {
    for (const cat of categories) {
      if (cat.prefixes.some((p) => key.startsWith(p))) return cat.id;
    }
    return OTHER_CATEGORY.id;
  }

  const groupedSettings = useMemo(() => {
    const groups: Record<string, SystemSettingRead[]> = {};
    for (const s of settings) {
      const catId = classifyKey(s.key);
      (groups[catId] ||= []).push(s);
    }
    for (const list of Object.values(groups)) {
      list.sort((a, b) => a.key.localeCompare(b.key));
    }
    return groups;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [settings, categories]);

  // DEV-678 — the state of a row, worst first: an error of its save, an unsaved edit, changed from its default, default.
  function stateOf(s: SystemSettingRead): RowState {
    if (saveErrors[s.key]) return "error";
    if ((drafts[s.key] ?? s.value) !== (savedNow[s.key] ?? s.value)) return "unsaved";
    return s.is_default && !(s.key in savedNow) ? "default" : "changed";
  }

  // DEV-679 — the categories that hold settings, in their order; „Ostatné“ last.
  const shown = [...categories, OTHER_CATEGORY].filter((cat) => (groupedSettings[cat.id] ?? []).length > 0);
  const [tab, setTab] = useState<string | null>(() => tabInAddress());
  const active = shown.find((cat) => cat.id === tab) ?? shown[0];
  function choose(id: string) {
    setTab(id);
    putTabInAddress(id);
  }
  const labelOf = (cat: SettingsCategory) => (cat.id === OTHER_CATEGORY.id ? t("system.otherCategory") : cat.label);

  // DEV-1095 — the value the row shows goes to the server as it is, an empty one too: the server decides whether the
  // setting may be empty (stores it) or not (refuses it with a sentence the row shows).
  async function handleSaveSetting(key: string, draft: string) {
    setSavingKey(key);
    setSaveErrors((prev) => ({ ...prev, [key]: "" }));
    try {
      const updated = await onSave(key, draft);
      setDrafts((prev) => ({ ...prev, [key]: updated.value }));
      setSavedNow((prev) => ({ ...prev, [key]: updated.value }));
      announceSaved();
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : t("system.unknownError");
      setSaveErrors((prev) => ({ ...prev, [key]: msg }));
    } finally {
      setSavingKey(null);
    }
  }

  return (
    <div className="p-6 max-w-3xl">
      <h2 className="text-sm font-semibold text-[var(--color-text-secondary)] mb-1">{t("system.title")}</h2>
      <p className="text-xs text-[var(--color-text-muted)] mb-4">
        {t("system.description")} {canEdit ? t("system.appliesSoon") : t("system.readOnlyHint")}
      </p>

      {loadError && (
        <div className="rounded-lg border border-[var(--color-state-error-bg)] bg-[var(--color-state-error-bg)] px-3 py-2 text-xs text-[var(--color-state-error-fg)] mb-4">
          {loadError}
        </div>
      )}
      {loading && !loadError && (
        <div className="text-xs text-[var(--color-text-muted)]">{t("common.loading")}</div>
      )}

      {!loading && !loadError && (
        <div className="space-y-4">
          {shown.length > 1 && (
            <div role="tablist" aria-label={t("system.title")} className="flex flex-wrap gap-1 border-b border-[var(--color-border-default)]">
              {shown.map((cat) => {
                const rows = groupedSettings[cat.id] ?? [];
                const states = rows.map(stateOf);
                const mark = states.includes("error") ? "error" : states.includes("unsaved") ? "unsaved" : null;
                const selected = cat.id === active?.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    role="tab"
                    aria-selected={selected}
                    data-category={cat.id}
                    onClick={() => choose(cat.id)}
                    className={
                      selected
                        ? "-mb-px flex items-center gap-1.5 rounded-t border-b-2 border-[var(--color-accent-primary)] px-3 py-1.5 text-xs font-semibold text-[var(--color-accent-text)]"
                        : "-mb-px flex items-center gap-1.5 rounded-t border-b-2 border-transparent px-3 py-1.5 text-xs text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]"
                    }
                  >
                    <span>{labelOf(cat)}</span>
                    <span className="rounded-full bg-[var(--color-surface)] px-1.5 text-[10px] text-[var(--color-text-muted)]">{rows.length}</span>
                    {mark && (
                      <span
                        data-mark={mark}
                        aria-label={t(mark === "error" ? "system.stateError" : "system.stateUnsaved")}
                        className={`h-2 w-2 rounded-full ${mark === "error" ? "bg-[var(--color-state-error-fg)]" : "bg-[var(--color-state-warning-fg)]"}`}
                      />
                    )}
                  </button>
                );
              })}
            </div>
          )}
          {active &&
            [active].map((cat) => {
              const rows = groupedSettings[cat.id] ?? [];
              const changed = rows.filter((r) => stateOf(r) !== "default").length;
              return (
                <section key={cat.id} role={shown.length > 1 ? "tabpanel" : undefined} aria-label={labelOf(cat)}>
                  <header className="mb-2 flex items-start justify-between gap-3 rounded-lg border-l-4 border-[var(--color-accent-primary)] bg-[var(--color-surface)] px-3 py-2">
                    <div className="min-w-0">
                      <h3 className="text-sm font-semibold text-[var(--color-text-primary)]">{labelOf(cat)}</h3>
                      {cat.description && <p className="mt-0.5 text-[11px] text-[var(--color-text-muted)]">{cat.description}</p>}
                    </div>
                    <span data-count="changed" className="shrink-0 text-[11px] font-medium text-[var(--color-state-success-fg)]">
                      {t("system.changedCount", { changed, total: rows.length })}
                    </span>
                  </header>
                  <div className="rounded-lg border border-[var(--color-border-default)] bg-[var(--color-canvas)] divide-y divide-[var(--color-border-default)]">
                    {rows.map((s) => {
                      const draft = drafts[s.key] ?? s.value;
                      const dirty = draft !== (savedNow[s.key] ?? s.value);
                      const inputType = inputTypeFor(s.value_type);
                      const saving = savingKey === s.key;
                      const err = saveErrors[s.key];
                      const state = stateOf(s);
                      return (
                        <div key={s.key} data-state={state} className={`border-l-4 p-4 ${STATE_STYLE[state].edge}`}>
                          <div className="flex items-start justify-between gap-4 mb-1">
                            <div className="min-w-0">
                              {/* Human label is the title (prose, not mono); the raw key once, small and muted.
                                  No label → the key IS the title (backward-compatible). DEV-678: no value type. */}
                              <div className="flex flex-wrap items-center gap-2">
                                <span className={s.label ? "text-sm font-medium text-[var(--color-text-primary)]" : "text-sm font-medium text-[var(--color-text-primary)] font-mono"}>{s.label || s.key}</span>
                                <span data-badge={state} className={`rounded-full px-1.5 py-0.5 text-[10px] font-medium ${STATE_STYLE[state].badge}`}>
                                  {t(state === "error" ? "system.stateError" : state === "unsaved" ? "system.stateUnsaved" : state === "changed" ? "system.stateChanged" : "system.stateDefault")}
                                </span>
                              </div>
                              {s.label && (
                                <div className="text-[10px] text-[var(--color-text-muted)] font-mono mt-0.5">{s.key}</div>
                              )}
                            </div>
                            {canEdit && (
                              <div className="flex shrink-0 items-center gap-2">
                                <button
                                  type="button"
                                  onClick={() => setDrafts((prev) => ({ ...prev, [s.key]: savedNow[s.key] ?? s.value }))}
                                  disabled={saving || !dirty}
                                  title={saving ? t("common.saving") : !dirty ? t("saveBar.unchanged") : undefined}
                                  className="shrink-0 px-3 py-1.5 text-xs font-medium rounded border border-[var(--color-border-default)] text-[var(--color-text-primary)] enabled:hover:bg-[var(--color-surface)] disabled:opacity-40 disabled:cursor-not-allowed"
                                >
                                  {t("common.cancel")}
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleSaveSetting(s.key, draft)}
                                  disabled={saving || !dirty || s.choices?.length === 0}
                                  title={
                                    saving
                                      ? undefined
                                      : s.choices?.length === 0
                                        ? t("system.choicesUnavailable")
                                        : !dirty
                                          ? t("saveBar.unchanged")
                                          : undefined
                                  }
                                  className="shrink-0 px-3 py-1.5 text-xs font-medium text-white bg-primary-600 enabled:hover:bg-primary-500 disabled:opacity-40 disabled:cursor-not-allowed rounded transition-colors"
                                >
                                  {saving ? t("common.saving") : t("common.save")}
                                </button>
                              </div>
                            )}
                          </div>
                          {s.description && (
                            <p className="text-xs text-[var(--color-text-muted)] mb-2 leading-relaxed">{s.description}</p>
                          )}
                          {s.choices && s.choices.length === 0 && (
                            <p className="text-xs text-[var(--color-status-warning)] mb-2">
                              {t("system.choicesUnavailable")}
                            </p>
                          )}
                          {s.choices ? (
                            // DEV-257: a value chosen from the app's own offer. A stored value the offer no longer
                            // holds is still shown — as itself, never silently swapped for the first choice.
                            <div className="flex items-center gap-2">
                              <select
                                value={draft}
                                onChange={(e) => setDrafts((prev) => ({ ...prev, [s.key]: e.target.value }))}
                                disabled={!canEdit || s.choices.length === 0}
                                className="w-full bg-[var(--color-surface)] border border-[var(--color-border-default)] rounded px-3 py-1.5 text-xs text-[var(--color-text-primary)] focus:outline-none focus:border-primary-500 disabled:opacity-50"
                              >
                                {!s.choices.some((c) => c.value === draft) && (
                                  <option value={draft}>{draft ? t("system.notOffered", { value: draft }) : t("system.notChosen")}</option>
                                )}
                                {s.choices.map((c) => (
                                  <option key={c.value} value={c.value}>
                                    {c.label}
                                  </option>
                                ))}
                              </select>
                              {s.unit && <span className="shrink-0 text-xs text-[var(--color-text-muted)]">{s.unit}</span>}
                            </div>
                          ) : inputType === "checkbox" ? (
                            <label className="flex items-center gap-2 text-xs text-[var(--color-text-secondary)]">
                              <input
                                type="checkbox"
                                checked={draft.toLowerCase() === "true" || draft === "1"}
                                onChange={(e) =>
                                  setDrafts((prev) => ({ ...prev, [s.key]: e.target.checked ? "true" : "false" }))
                                }
                                disabled={!canEdit}
                                className="rounded border-[var(--color-border-default)] bg-[var(--color-surface)] text-primary-500 focus:ring-primary-500 disabled:opacity-50"
                              />
                              <span className="font-mono">{draft}</span>
                            </label>
                          ) : (
                            <div className="flex items-center gap-2">
                              <input
                                type={inputType}
                                value={draft}
                                onChange={(e) => setDrafts((prev) => ({ ...prev, [s.key]: e.target.value }))}
                                disabled={!canEdit}
                                step={s.value_type === "float" ? "any" : undefined}
                                className="w-full bg-[var(--color-surface)] border border-[var(--color-border-default)] rounded px-3 py-1.5 text-xs text-[var(--color-text-primary)] font-mono focus:outline-none focus:border-primary-500 disabled:opacity-50"
                              />
                              {/* passive unit hint after the editor — "sekúnd", "€ / hod", … */}
                              {s.unit && <span className="shrink-0 text-xs text-[var(--color-text-muted)]">{s.unit}</span>}
                            </div>
                          )}
                          <div className="mt-2 text-[11px] flex items-center gap-2 flex-wrap">
                            {s.is_default ? (
                              <span className="text-[var(--color-text-muted)]">{t("system.defaultValue")}</span>
                            ) : (
                              <span className="text-[var(--color-text-muted)]">
                                {t("system.changed")}
                                {s.updated_by_username && (
                                  <> — <span className="text-[var(--color-text-secondary)] font-medium">{s.updated_by_username}</span></>
                                )}
                                {s.updated_at && (
                                  <> · {formatDateTime(s.updated_at, locale)}</>
                                )}
                              </span>
                            )}
                            {err && <span className="text-[var(--color-status-error)]">{err}</span>}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </section>
              );
            })}
          {!canEdit && (
            <p className="text-[11px] text-[var(--color-text-muted)] italic">
              {t("system.noPermission")}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
