// DEV-861 — the greyed „Uložiť“ and „Zrušiť“ under a form and in Nastavenia → Systém say on hover why they cannot be
// used. 22.12.2026 NEX Inbox 2.3.1 brought the ICC rule „every greyed button says why“ and had to name an exception for
// ten of its forms, because the buttons of the library gave no reason when nothing had changed.
import assert from "node:assert/strict";
import { test } from "node:test";

import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";

import { SaveBar, SystemSettingsPanel } from "../dist/index.js";

const UNCHANGED = "Zatiaľ ste nič nezmenili.";

/** Each button of the markup: its text, whether greyed, and its reason. */
function buttons(html) {
  return [...html.matchAll(/<button([^>]*)>([^<]*)<\/button>/g)].map((m) => ({
    text: m[2],
    greyed: / disabled=""/.test(m[1]),
    why: m[1].match(/ title="([^"]*)"/)?.[1] ?? null,
  }));
}

const saveBar = (props) =>
  buttons(renderToStaticMarkup(h(SaveBar, { dirty: false, onSave: () => {}, onCancel: () => {}, ...props })));

test("with nothing changed both greyed buttons under a form say so", () => {
  assert.deepEqual(saveBar({}), [
    { text: "Zrušiť", greyed: true, why: UNCHANGED },
    { text: "Uložiť", greyed: true, why: UNCHANGED },
  ]);
});

test("in a dialog Zrušiť stays usable and says nothing; Uložiť says nothing changed", () => {
  assert.deepEqual(saveBar({ inDialog: true }), [
    { text: "Zrušiť", greyed: false, why: null },
    { text: "Uložiť", greyed: true, why: UNCHANGED },
  ]);
});

test("while saving Zrušiť says the save is on its way and Uložiť says it in its label", () => {
  assert.deepEqual(saveBar({ dirty: true, saving: true }), [
    { text: "Zrušiť", greyed: true, why: "Ukladám…" },
    { text: "Ukladám…", greyed: true, why: null },
  ]);
});

test("a changed form has both buttons usable, without a reason; a wrong field still greys Uložiť with its own", () => {
  assert.deepEqual(saveBar({ dirty: true }), [
    { text: "Zrušiť", greyed: false, why: null },
    { text: "Uložiť", greyed: false, why: null },
  ]);
  assert.deepEqual(saveBar({ dirty: true, invalid: true })[1], {
    text: "Uložiť",
    greyed: true,
    why: "Najprv opravte pole s chybou.",
  });
});

test("the greyed buttons of a setting in Systém say nothing changed", () => {
  const html = renderToStaticMarkup(
    h(SystemSettingsPanel, {
      settings: [
        { key: "x", label: "Strop", value: "1", value_type: "int", description: "", updated_at: null, updated_by: null },
      ],
      categories: [],
      canEdit: true,
      onSave: async () => ({}),
    }),
  );
  const own = buttons(html).filter((b) => b.text === "Zrušiť" || b.text === "Uložiť");

  assert.deepEqual(own, [
    { text: "Zrušiť", greyed: true, why: UNCHANGED },
    { text: "Uložiť", greyed: true, why: UNCHANGED },
  ]);
});

// DEV-1296 — the app knows why Uložiť cannot be used („Vyplňte meno.“) and gives it to the bar; the library's own
// sentence on the button covered the reason NEX HelpDesk 1.2.1 put around the bar (31.12.2026).
const NAME = "Vyplňte meno.";

test("the app's reason is what the greyed Uložiť says, before nothing changed and before a wrong field", () => {
  assert.deepEqual(saveBar({ inDialog: true, blockedReason: NAME })[1], { text: "Uložiť", greyed: true, why: NAME });
  assert.deepEqual(saveBar({ dirty: true, invalid: true, blockedReason: NAME })[1], {
    text: "Uložiť",
    greyed: true,
    why: NAME,
  });
});

test("the app's reason does not touch a usable Uložiť, a save on its way, nor Zrušiť", () => {
  assert.deepEqual(saveBar({ dirty: true, blockedReason: NAME }), [
    { text: "Zrušiť", greyed: false, why: null },
    { text: "Uložiť", greyed: false, why: null },
  ]);
  assert.deepEqual(saveBar({ dirty: true, saving: true, blockedReason: NAME }), [
    { text: "Zrušiť", greyed: true, why: "Ukladám…" },
    { text: "Ukladám…", greyed: true, why: null },
  ]);
  assert.deepEqual(saveBar({ blockedReason: NAME })[0], { text: "Zrušiť", greyed: true, why: UNCHANGED });
});
