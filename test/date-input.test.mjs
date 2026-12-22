// DEV-860 — a date is typed and shown as dd.mm.yyyy, whatever the language of the browser. The apps drew dates with the
// browser's own field (type="date"), whose form is the browser's: „07. 12. 2026“ in a Slovak browser, „12/07/2026“ in
// an English one — in NEX Inbox 2.3.0 next to a sentence that wrote „07.12.2026“. 53 such fields in nine apps.
import assert from "node:assert/strict";
import { test } from "node:test";

import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";

import { DateInput, I18nProvider, formatDateInput, parseDateInput } from "../dist/index.js";

function render(props, language = "sk") {
  return renderToStaticMarkup(h(I18nProvider, { language }, h(DateInput, { onChange() {}, ...props })));
}

function inputs(html) {
  return [...html.matchAll(/<input([^>]*)>/g)].map((m) => m[1]);
}

function attribute(tag, name) {
  return tag.match(new RegExp(` ${name}="([^"]*)"`))?.[1] ?? null;
}

test("a typed date is read in every usual way and given to the app as yyyy-mm-dd", () => {
  for (const [typed, iso] of [
    ["07.12.2026", "2026-12-07"],
    ["7.12.2026", "2026-12-07"],
    ["7. 12. 2026", "2026-12-07"],
    [" 7/12/2026 ", "2026-12-07"],
    ["7-12-2026", "2026-12-07"],
    ["7,12,2026", "2026-12-07"],
    ["07122026", "2026-12-07"],
    ["29.02.2028", "2028-02-29"],
    ["31.12.2026.", "2026-12-31"],
  ]) {
    assert.deepEqual(parseDateInput(typed), { iso, problem: null }, typed);
  }
  assert.deepEqual(parseDateInput("   "), { iso: "", problem: null });
});

test("what is not a date is refused with the reason, never handed over", () => {
  for (const [typed, problem] of [
    ["12/2026", "form"],
    ["7.12.26", "form"],
    ["dnes", "form"],
    ["2026-12-07", "form"],
    ["31.02.2026", "day"],
    ["29.02.2027", "day"],
    ["00.12.2026", "day"],
    ["07.13.2026", "day"],
  ]) {
    assert.deepEqual(parseDateInput(typed), { iso: null, problem }, typed);
  }
  assert.deepEqual(parseDateInput("30.11.2026", "2026-12-01"), { iso: null, problem: "early" });
  assert.deepEqual(parseDateInput("01.12.2026", "2026-12-01"), { iso: "2026-12-01", problem: null });
  assert.deepEqual(parseDateInput("01.01.2027", undefined, "2026-12-31"), { iso: null, problem: "late" });
});

test("a stored date is shown as dd.mm.yyyy, nothing else as a date", () => {
  assert.equal(formatDateInput("2026-12-01"), "01.12.2026");
  assert.equal(formatDateInput(""), "");
  assert.equal(formatDateInput(null), "");
  assert.equal(formatDateInput("01.12.2026"), "");
});

test("the field is the library's own text field with the date as dd.mm.yyyy — in every language", () => {
  for (const [language, placeholder, pick] of [
    ["sk", "dd.mm.rrrr", "Vybrať dátum z kalendára"],
    ["en", "dd.mm.yyyy", "Pick the date from the calendar"],
    ["hu", "nn.hh.éééé", "Dátum kiválasztása a naptárból"],
  ]) {
    const html = render({ value: "2026-12-01", id: "from" }, language);
    const [shown, picker] = inputs(html);
    assert.equal(attribute(shown, "type"), "text", language);
    assert.equal(attribute(shown, "value"), "01.12.2026", language);
    assert.equal(attribute(shown, "id"), "from", language);
    assert.equal(attribute(shown, "placeholder"), placeholder, language);
    assert.equal(attribute(shown, "inputMode"), "decimal", language);
    assert.match(html, new RegExp(`<button type="button"[^>]* aria-label="${pick}" title="${pick}"`), language);
    // The calendar is the browser's own picker, opened by the button; the field itself never shows its form.
    assert.equal(attribute(picker, "type"), "date", language);
    assert.equal(attribute(picker, "value"), "2026-12-01", language);
    assert.equal(attribute(picker, "tabindex") ?? attribute(picker, "tabIndex"), "-1", language);
    assert.equal(attribute(picker, "aria-hidden"), "true", language);
  }
});

test("an empty date shows the form to type, the limits reach the calendar, and a greyed field greys the calendar too", () => {
  const [shown, picker] = inputs(render({ value: "", min: "2026-12-01", max: "2026-12-31", disabled: true }));
  assert.equal(attribute(shown, "value"), "");
  assert.equal(attribute(picker, "min"), "2026-12-01");
  assert.equal(attribute(picker, "max"), "2026-12-31");
  assert.match(shown, / disabled=""/);
  assert.match(render({ value: "", disabled: true }), /<button type="button" disabled=""/);
});

test("the field is as wide as a date, unless the app gives its own width", () => {
  const outer = (html) => html.match(/^<span class="([^"]*)"/)?.[1] ?? "";
  assert.match(outer(render({ value: "" })), /(^|\s)w-40(\s|$)/);
  assert.doesNotMatch(outer(render({ value: "", className: "w-full" })), /w-40/);
  assert.match(outer(render({ value: "", className: "w-full" })), /(^|\s)w-full(\s|$)/);
});
