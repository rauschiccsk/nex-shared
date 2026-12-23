// DEV-860 — a date field in a form saved by SaveBar, the way the apps use it (no <form> around it). 23.12.2026 in the UAT
// of NEX Inbox 2.3.1 („Dátum, od ktorého sa faktúry odovzdávajú“): after 31.02.2026 the field said „Taký deň v kalendári
// nie je.“, but Zrušiť stayed grey, and after a valid change to 02.12.2026 and then 31.02.2026 Uložiť was active and
// would have saved 02.12.2026 while the field showed the error. The field kept what is not a date to itself; the
// earlier tests of 0.54.0 looked at the drawn markup only and relied on a <form> that the apps do not have.
// Runs on the built bundle, in a browser document (jsdom), typing and clicking like a person.
import assert from "node:assert/strict";
import { test } from "node:test";

import { JSDOM } from "jsdom";

const dom = new JSDOM("<!doctype html><html><body></body></html>", { url: "http://localhost/" });
globalThis.window = dom.window;
globalThis.document = dom.window.document;
// Node 20 has no navigator; a newer Node has a read-only one — react-dom reads only the user agent.
Object.defineProperty(globalThis, "navigator", { value: dom.window.navigator, configurable: true });
globalThis.IS_REACT_ACT_ENVIRONMENT = true;

const { act, createElement: h, useState } = await import("react");
const { createRoot } = await import("react-dom/client");
const { DateInput, I18nProvider, SaveBar } = await import("../dist/index.js");

const SAVED = "2026-12-01";

/** A form like NEX Inbox's NEX DualBook section: one date, Zrušiť and Uložiť under it. */
function Form({ saved, min, saves }) {
  const [draft, setDraft] = useState(saved);
  return h(
    I18nProvider,
    { language: "sk" },
    h(
      "div",
      null,
      h(DateInput, { value: draft, min, onChange: setDraft, "aria-label": "Odovzdávať od" }),
      h(SaveBar, {
        dirty: draft !== saved,
        invalid: draft === null,
        onSave: () => saves.push(draft),
        onCancel: () => setDraft(saved),
      }),
    ),
  );
}

async function open({ min } = {}) {
  const host = document.createElement("div");
  document.body.replaceChildren(host);
  const saves = [];
  const root = createRoot(host);
  await act(async () => root.render(h(Form, { saved: SAVED, min, saves })));
  const field = () => host.querySelector('input[aria-label="Odovzdávať od"]');
  const button = (text) => [...host.querySelectorAll("button")].find((b) => b.textContent.trim() === text);
  return {
    saves,
    field,
    cancel: () => button("Zrušiť"),
    save: () => button("Uložiť"),
    reason: () => host.querySelector('[role="alert"]')?.textContent ?? null,
    async type(text) {
      const setValue = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
      await act(async () => {
        setValue.call(field(), text);
        field().dispatchEvent(new window.Event("input", { bubbles: true }));
      });
    },
    async leave() {
      await act(async () => field().dispatchEvent(new window.FocusEvent("focusout", { bubbles: true })));
    },
    async click(b) {
      await act(async () => b.dispatchEvent(new window.MouseEvent("click", { bubbles: true })));
    },
    close: () => act(async () => root.unmount()),
  };
}

test("a day the calendar does not have: Uložiť waits with the reason, Zrušiť brings the saved date back", async () => {
  const form = await open();
  assert.equal(form.field().value, "01.12.2026");
  assert.equal(form.cancel().disabled, true);
  assert.equal(form.save().disabled, true);

  await form.type("31.02.2026");
  await form.leave();
  assert.equal(form.reason(), "Taký deň v kalendári nie je.");
  assert.equal(form.cancel().disabled, false, "Zrušiť must bring the saved date back");
  assert.equal(form.save().disabled, true, "what is not a date is never saved");
  assert.equal(form.save().title, "Najprv opravte pole s chybou.");

  await form.click(form.cancel());
  assert.equal(form.field().value, "01.12.2026");
  assert.equal(form.reason(), null);
  assert.equal(form.cancel().disabled, true);
  assert.equal(form.save().disabled, true);
  await form.close();
});

test("a valid change and then a day that is none: Uložiť does not save the earlier date", async () => {
  const form = await open();
  await form.type("02.12.2026");
  assert.equal(form.save().disabled, false);
  await form.click(form.save());
  assert.deepEqual(form.saves, ["2026-12-02"]);

  await form.type("31.02.2026");
  await form.leave();
  assert.equal(form.reason(), "Taký deň v kalendári nie je.");
  assert.equal(form.save().disabled, true);
  await form.click(form.save());
  assert.deepEqual(form.saves, ["2026-12-02"], "the click on a greyed Uložiť saves nothing");
  assert.equal(form.cancel().disabled, false);
  await form.close();
});

test("a date typed only half way and a date before the earliest one are not dates either", async () => {
  const form = await open({ min: "2026-12-01" });
  await form.type("02.1");
  assert.equal(form.save().disabled, true, "half a date is not saved");
  assert.equal(form.cancel().disabled, false);
  await form.type("30.11.2026");
  await form.leave();
  assert.equal(form.reason(), "Najskorší možný dátum je 01.12.2026.");
  assert.equal(form.save().disabled, true);
  await form.type("05.12.2026");
  await form.leave();
  assert.equal(form.reason(), null);
  assert.equal(form.save().disabled, false);
  await form.close();
});

test("emptying the field is a change the app gets as \"\", not a date that is none", async () => {
  const form = await open();
  await form.type("");
  assert.equal(form.save().disabled, false);
  await form.click(form.save());
  assert.deepEqual(form.saves, [""]);
  await form.close();
});
