// DEV-520 — every form saves the same way: Uložiť only when something changed, Zrušiť next to it (drops the changes;
// in a dialog closes it), never „Uložené“ by the button, and „✓ Uložené“ green at the top right of the screen, gone by
// itself. 26.11.2026 NEX HelpDesk (Asistent → Telefón) showed „Uložené.“ by the button after a change that was not
// saved. The Director: „…tlačidlo uložiť je aktívny len vtedy ak sa niečo zmenilo vo formulári. Okrem toho informáciu
// "Uložené" netreba vypísať vedľa buttonu, namiesto toho má byť tlačidlo zrušiť … Informáciu o tom že záznam bol
// uložený vypíšme v pravo hore zelenou farbou a fajkou pred textom.“ Runs on the built bundle.
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { mock, test } from "node:test";

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";

import {
  AgentsPanel,
  AppShell,
  MyAccountPanel,
  SAVED_NOTICE_MS,
  SaveBar,
  SavedNotice,
  SystemSettingsPanel,
  UserForm,
  announceSaved,
  hasChanges,
} from "../dist/index.js";

/** Every <button> in the markup: its text and whether it is disabled. */
function buttons(html) {
  return [...html.matchAll(/<button([^>]*)>((?:(?!<\/button>).)*)<\/button>/gs)].map((m) => ({
    text: m[2].replace(/<[^>]+>/g, "").trim(),
    disabled: /\sdisabled=""/.test(m[1]),
  }));
}
const bar = (props) => buttons(renderToStaticMarkup(createElement(SaveBar, { onSave() {}, onCancel() {}, ...props })));

test("with no change Uložiť and Zrušiť are both inactive, and nothing says „Uložené“", () => {
  assert.deepEqual(bar({ dirty: false }), [
    { text: "Zrušiť", disabled: true },
    { text: "Uložiť", disabled: true },
  ]);
  assert.ok(!renderToStaticMarkup(createElement(SaveBar, { dirty: false, onSave() {}, onCancel() {} })).includes("Uložené"));
});

test("a change makes both active; while saving both wait", () => {
  assert.deepEqual(bar({ dirty: true }), [
    { text: "Zrušiť", disabled: false },
    { text: "Uložiť", disabled: false },
  ]);
  assert.deepEqual(bar({ dirty: true, saving: true }), [
    { text: "Zrušiť", disabled: true },
    { text: "Ukladám…", disabled: true },
  ]);
});

test("in a dialog Zrušiť closes it even with no change", () => {
  assert.deepEqual(bar({ dirty: false, inDialog: true }), [
    { text: "Zrušiť", disabled: false },
    { text: "Uložiť", disabled: true },
  ]);
});

test("a change is a different value, not a different order of the fields", () => {
  assert.equal(hasChanges({ a: "1", b: ["SK", "CZ"] }, { b: ["SK", "CZ"], a: "1" }), false);
  assert.equal(hasChanges({ a: "1" }, { a: "2" }), true);
  assert.equal(hasChanges({ b: ["SK", "CZ"] }, { b: ["CZ", "SK"] }), true);
});

test("„✓ Uložené“ shows green at the top right and is gone by itself", () => {
  mock.timers.enable({ apis: ["setTimeout"] });
  try {
    const quiet = renderToStaticMarkup(createElement(SavedNotice));
    assert.ok(!quiet.includes("Uložené"));
    // A screen reader hears it (a polite live region that is always there), but it takes no role: an app's own
    // „status“ stays the only one its tests find (nex-app-kit 0.22.0 — „Found multiple elements with the role status“).
    assert.match(quiet, /aria-live="polite"/);
    assert.ok(!quiet.includes('role="status"'));
    announceSaved();
    const shown = renderToStaticMarkup(createElement(SavedNotice));
    assert.match(shown, /class="[^"]*fixed[^"]*top-4[^"]*right-4/);
    assert.match(shown, /class="[^"]*color-state-success[^"]*"[^>]*><span aria-hidden="true">✓<\/span><span>Uložené<\/span>/);
    announceSaved("Údaje boli uložené.");
    assert.match(renderToStaticMarkup(createElement(SavedNotice)), /✓<\/span><span>Údaje boli uložené\.<\/span>/);
    mock.timers.tick(SAVED_NOTICE_MS);
    assert.ok(!renderToStaticMarkup(createElement(SavedNotice)).includes("uložené"));
  } finally {
    mock.timers.reset();
  }
});

test("every app on AppShell has the place for it", () => {
  mock.timers.enable({ apis: ["setTimeout"] });
  try {
    announceSaved();
    const html = renderToStaticMarkup(createElement(AppShell, { sidebar: null, header: null }, "obsah"));
    assert.match(html, /aria-live="polite"[^>]*>.*✓<\/span><span>Uložené<\/span>/s);
  } finally {
    mock.timers.reset();
  }
});

test("the kit's own forms keep it: system settings, agents, my account, a person", () => {
  const setting = {
    key: "a_b", value: "2", value_type: "int", description: null, label: "A",
    updated_at: null, updated_by: null, updated_by_username: null, is_default: true,
  };
  const system = renderToStaticMarkup(
    createElement(SystemSettingsPanel, { settings: [setting], categories: [], canEdit: true, onSave: async () => setting }),
  );
  assert.deepEqual(buttons(system), [
    { text: "Zrušiť", disabled: true },
    { text: "Uložiť", disabled: true },
  ]);

  const agents = renderToStaticMarkup(
    createElement(AgentsPanel, {
      roles: [{ id: "r", label: "Agent" }],
      models: [{ id: "opus", label: "Opus" }],
      efforts: ["high"],
      drafts: { r: { model: "opus", effort: "high" } },
      onSave: async () => {},
    }),
  );
  assert.deepEqual(buttons(agents), [
    { text: "Zrušiť", disabled: true },
    { text: "Uložiť", disabled: true },
  ]);

  const account = renderToStaticMarkup(
    createElement(MyAccountPanel, {
      user: { username: "jan", role: "user", email: "jan@firma.sk", first_name: "Ján", last_name: "Novák" },
      roleLabel: "Používateľ",
      telegram: false,
      onSaveProfile: async () => {},
      onChangePassword: async () => {},
    }),
  );
  const profile = buttons(account).slice(0, 2);
  assert.deepEqual(profile, [
    { text: "Zrušiť", disabled: true },
    { text: "Uložiť", disabled: true },
  ]);

  const person = renderToStaticMarkup(
    createElement(UserForm, {
      mode: "edit",
      initial: { id: "u", username: "eva", email: "e@firma.sk", role: "user", is_active: true, created_at: "x", updated_at: "x" },
      roleOptions: [{ value: "user", label: "Používateľ" }],
      fieldSchema: { fields: [], passwordMinLength: 8 },
      submitting: false,
      onSubmit: async () => {},
      onCancel() {},
    }),
  );
  assert.deepEqual(buttons(person).filter((b) => b.text === "Uložiť"), [{ text: "Uložiť", disabled: true }]);
});

test("nothing in the kit says „Uložené“ by a button — only the notice at the top right does", () => {
  const src = new URL("../src/", import.meta.url);
  const inline = [];
  for (const name of readdirSync(src).filter((n) => n.endsWith(".tsx") && n !== "savedNotice.tsx")) {
    const text = readFileSync(new URL(name, src), "utf8");
    for (const m of text.matchAll(/t\("(common|account)\.saved"\)/g)) {
      if (!text.slice(Math.max(0, m.index - 14), m.index).endsWith("announceSaved(")) inline.push(name);
    }
  }
  assert.deepEqual(inline, []);
  assert.ok(readdirSync(src).filter((n) => n.endsWith(".tsx")).length > 20); // it reads the kit, not an empty folder
});
