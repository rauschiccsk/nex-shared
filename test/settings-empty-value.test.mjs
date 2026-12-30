// DEV-1095 — a cleared setting reaches the server; the server decides whether it may be empty.
// 29.12.2026 in the UAT of NEX Finance 0.7.0 (Nastavenia → Systém, „Server pošty (SMTP)“, which may be empty): the field
// was cleared and Uložiť clicked three times — the row stayed „neuložené“, no sentence, and after a reload the old server
// was back. The panel dropped an empty value before sending it, although the template's server stores it for a setting
// that allows it and refuses it with a sentence for one that does not. Runs on the built bundle, in a browser document
// (jsdom), typing and clicking like a person.
import assert from "node:assert/strict";
import { test } from "node:test";

import { JSDOM } from "jsdom";

const dom = new JSDOM("<!doctype html><html><body></body></html>", { url: "http://localhost/" });
globalThis.window = dom.window;
globalThis.document = dom.window.document;
// Node 20 has no navigator; a newer Node has a read-only one — react-dom reads only the user agent.
Object.defineProperty(globalThis, "navigator", { value: dom.window.navigator, configurable: true });
globalThis.IS_REACT_ACT_ENVIRONMENT = true;

const { act, createElement: h } = await import("react");
const { createRoot } = await import("react-dom/client");
const { I18nProvider, SystemSettingsPanel } = await import("../dist/index.js");

const SMTP = {
  key: "fin_smtp_host",
  value: "smtp.neexistuje.invalid",
  value_type: "string",
  label: "Server pošty (SMTP)",
  description: null,
  unit: null,
  updated_at: null,
  updated_by: null,
  updated_by_username: null,
  is_default: false,
};
const REFUSED = "Pole „Port servera pošty“ nesmie byť prázdne.";

async function open(onSave) {
  const host = document.createElement("div");
  document.body.replaceChildren(host);
  const root = createRoot(host);
  const categories = [{ id: "mail", label: "Pošta", description: "", prefixes: ["fin_smtp_"] }];
  await act(async () =>
    root.render(h(I18nProvider, { language: "sk" }, h(SystemSettingsPanel, { settings: [SMTP], categories, canEdit: true, onSave }))),
  );
  const field = () => host.querySelector('input[type="text"]');
  const row = () => host.querySelector(`[data-state]`);
  return {
    field,
    row,
    async clear() {
      const setValue = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
      await act(async () => {
        setValue.call(field(), "");
        field().dispatchEvent(new window.Event("input", { bubbles: true }));
      });
    },
    async save() {
      const button = [...host.querySelectorAll("button")].find((b) => b.textContent.trim() === "Uložiť");
      await act(async () => button.dispatchEvent(new window.MouseEvent("click", { bubbles: true })));
    },
    close: () => act(async () => root.unmount()),
  };
}

test("a field that may be empty is cleared and saved empty", async () => {
  const sent = [];
  const panel = await open(async (key, value) => {
    sent.push([key, value]);
    return { ...SMTP, value };
  });

  await panel.clear();
  assert.equal(panel.row().dataset.state, "unsaved");
  await panel.save();

  assert.deepEqual(sent, [["fin_smtp_host", ""]]);
  assert.equal(panel.field().value, "");
  assert.equal(panel.row().dataset.state, "changed");
  await panel.close();
});

test("a field that may not be empty says why the server refused it, it does not stay silent", async () => {
  const sent = [];
  const panel = await open(async (key, value) => {
    sent.push([key, value]);
    throw new Error(REFUSED);
  });

  await panel.clear();
  await panel.save();

  assert.deepEqual(sent, [["fin_smtp_host", ""]]);
  assert.equal(panel.row().dataset.state, "error");
  assert.ok(panel.row().textContent.includes(REFUSED), panel.row().textContent);
  await panel.close();
});
