/**
 * AgentsPanel — per-role model + effort grid (NEX Studio CR-NS-040 behaviour),
 * rendered only where the app has agents. Role-agnostic: the roles, models and
 * effort levels are all injected, never hardcoded.
 *
 * `drafts` is the app-loaded baseline (a row per role id); the panel seeds its
 * editable grid from it and persists a row via `onSave(roleId, { model, effort })`
 * (resolve → ✓ flash; reject → the app surfaces the message via `saveErrors`).
 */

import { useEffect, useState } from "react";
import { hasChanges } from "./formChanges";
import { useT, type MessageKey } from "./i18n";
import { announceSaved } from "./savedNotice";

// Human labels for the known Claude reasoning-effort levels, in the person's language (DEV-393) — a non-expert
// should read „Nízka“/„Maximálna“, not the raw "low"/"xhigh"/"max" jargon. The option VALUE stays the raw level (what
// the CLI needs); only the DISPLAYED text changes. Any value not in this map falls back to itself, so an app passing
// custom effort levels still renders correctly.
const EFFORT_KEYS: Record<string, MessageKey> = {
  low: "agents.effort.low",
  medium: "agents.effort.medium",
  high: "agents.effort.high",
  xhigh: "agents.effort.xhigh",
  max: "agents.effort.max",
};

/** One role's draft selection. Empty string = "use the default". ``helperModel`` (optional) is the model
 * a role's dynamically-spawned helper agents run on — only meaningful for roles in
 * ``helperModelRoleIds`` (the doer that spawns helpers); absent/"" = the dispatch default. */
export interface AgentDraft {
  model: string;
  effort: string;
  helperModel?: string;
}

export interface AgentsPanelProps {
  roles: { id: string; label: string }[];
  models: { id: string; label: string }[];
  efforts: string[];
  /** App-loaded baseline per role id (stable after load). */
  drafts: Record<string, AgentDraft>;
  /** Persist one role's config. Resolve → flash; reject → app sets `saveErrors`. */
  onSave: (roleId: string, value: AgentDraft) => Promise<void>;
  /** Options for the optional per-role "helper model" selector (model IDs the spawned helpers may run on).
   * Omitted/empty → no helper-model selector is shown for any role. */
  helperModels?: { id: string; label: string }[];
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

function seedState(
  roles: { id: string; label: string }[],
  drafts: Record<string, AgentDraft>,
): Record<string, AgentDraft> {
  const out: Record<string, AgentDraft> = {};
  for (const r of roles) {
    const d = drafts[r.id];
    out[r.id] = { model: d?.model ?? "", effort: d?.effort ?? "", helperModel: d?.helperModel ?? "" };
  }
  return out;
}

export function AgentsPanel({
  roles,
  models,
  efforts,
  drafts,
  onSave,
  helperModels,
  helperModelRoleIds = [],
  loading = false,
  loadError = "",
  saveErrors = {},
}: AgentsPanelProps) {
  const t = useT();
  const [edit, setEdit] = useState<Record<string, AgentDraft>>(() => seedState(roles, drafts));
  const [savingRole, setSavingRole] = useState<string | null>(null);
  // DEV-520: what is saved per role — Uložiť and Zrušiť are active only when the row differs from it.
  const [saved, setSaved] = useState<Record<string, AgentDraft>>(() => seedState(roles, drafts));
  const showHelperModel = (roleId: string) =>
    Boolean(helperModels && helperModels.length > 0 && helperModelRoleIds.includes(roleId));

  // Re-seed when the app finishes loading (drafts/roles become available).
  useEffect(() => {
    setEdit(seedState(roles, drafts));
    setSaved(seedState(roles, drafts));
  }, [roles, drafts]);

  async function handleSave(roleId: string) {
    const draft = edit[roleId] ?? { model: "", effort: "", helperModel: "" };
    setSavingRole(roleId);
    try {
      await onSave(roleId, draft);
      setSaved((prev) => ({ ...prev, [roleId]: draft }));
      announceSaved();
    } catch {
      // The app surfaces the message via the `saveErrors` prop.
    } finally {
      setSavingRole(null);
    }
  }

  return (
    <div className="p-6 max-w-3xl">
      <h2 className="text-sm font-semibold text-[var(--color-text-secondary)] mb-1">
        {t("agents.title")}
      </h2>
      <p className="text-xs text-[var(--color-text-muted)] mb-4">
        {t("agents.description")}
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
        <div className="rounded-lg border border-[var(--color-border-default)] bg-[var(--color-canvas)] divide-y divide-[var(--color-border-default)]">
          {roles.map((r) => {
            const draft = edit[r.id] ?? { model: "", effort: "", helperModel: "" };
            const saving = savingRole === r.id;
            const dirty = hasChanges(saved[r.id], draft);
            const err = saveErrors[r.id];
            return (
              <div key={r.id} className="p-4">
                <div className="flex items-start justify-between gap-4 mb-2">
                  <div className="text-sm font-medium text-[var(--color-text-primary)]">{r.label}</div>
                  <div className="flex shrink-0 items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setEdit((prev) => ({ ...prev, [r.id]: saved[r.id] }))}
                      disabled={saving || !dirty}
                      className="shrink-0 px-3 py-1.5 text-xs font-medium rounded border border-[var(--color-border-default)] text-[var(--color-text-primary)] hover:bg-[var(--color-surface)] disabled:opacity-40 disabled:cursor-not-allowed"
                    >
                      {t("common.cancel")}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleSave(r.id)}
                      disabled={saving || !dirty}
                      className="shrink-0 px-3 py-1.5 text-xs font-medium text-white bg-primary-600 hover:bg-primary-500 disabled:opacity-40 disabled:cursor-not-allowed rounded transition-colors"
                    >
                      {saving ? t("common.saving") : t("common.save")}
                    </button>
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <label className="block">
                    <span className="text-[10px] text-[var(--color-text-muted)] uppercase tracking-widest">{t("agents.model")}</span>
                    <select
                      value={draft.model}
                      onChange={(e) =>
                        setEdit((prev) => ({ ...prev, [r.id]: { ...draft, model: e.target.value } }))
                      }
                      className="mt-1 w-full bg-[var(--color-surface)] border border-[var(--color-border-default)] rounded px-3 py-1.5 text-xs text-[var(--color-text-primary)] focus:outline-none focus:border-primary-500"
                    >
                      <option value="">{t("agents.default")}</option>
                      {models.map((m) => (
                        <option key={m.id} value={m.id}>
                          {m.label}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label className="block">
                    <span className="text-[10px] text-[var(--color-text-muted)] uppercase tracking-widest">{t("agents.effort")}</span>
                    <select
                      value={draft.effort}
                      onChange={(e) =>
                        setEdit((prev) => ({ ...prev, [r.id]: { ...draft, effort: e.target.value } }))
                      }
                      className="mt-1 w-full bg-[var(--color-surface)] border border-[var(--color-border-default)] rounded px-3 py-1.5 text-xs text-[var(--color-text-primary)] focus:outline-none focus:border-primary-500"
                    >
                      <option value="">{t("agents.default")}</option>
                      {efforts.map((ef) => (
                        <option key={ef} value={ef}>
                          {EFFORT_KEYS[ef] ? t(EFFORT_KEYS[ef]) : ef}
                        </option>
                      ))}
                    </select>
                  </label>
                </div>
                {showHelperModel(r.id) && (
                  <label className="block mt-3">
                    <span className="text-[10px] text-[var(--color-text-muted)] uppercase tracking-widest">
                      {t("agents.helperModel")}
                    </span>
                    <select
                      value={draft.helperModel ?? ""}
                      onChange={(e) =>
                        setEdit((prev) => ({ ...prev, [r.id]: { ...draft, helperModel: e.target.value } }))
                      }
                      className="mt-1 w-full bg-[var(--color-surface)] border border-[var(--color-border-default)] rounded px-3 py-1.5 text-xs text-[var(--color-text-primary)] focus:outline-none focus:border-primary-500"
                    >
                      <option value="">{t("agents.helperDefault")}</option>
                      {(helperModels ?? []).map((m) => (
                        <option key={m.id} value={m.id}>
                          {m.label}
                        </option>
                      ))}
                    </select>
                    <span className="mt-1 block text-[10px] text-[var(--color-text-muted)]">
                      {t("agents.helperHint")}
                    </span>
                  </label>
                )}
                <div className="mt-2 text-[11px] flex items-center gap-2">
                  {err && <span className="text-[var(--color-status-error)]">{err}</span>}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
