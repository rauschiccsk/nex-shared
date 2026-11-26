// DEV-518 — a field is as wide as what goes into it: a time narrow, a date or a number a little wider, an ordinary
// field never wider than a reasonable column, a select as wide as its options. 26.11.2026 the first setup of NEX
// HelpDesk (Asistent → Pracovný čas): the time „08:00“ stretched over the whole screen and the second time was past
// its right edge — Input and Select were always `w-full`. The Director: „Chcel by som aby dlžka editorov bolo rozumne
// prispôsobené k údajom, čo zadávam.“ Runs on the built bundle.
import assert from "node:assert/strict";
import { test } from "node:test";

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";

import { Input, Select } from "../dist/index.js";

function classes(element) {
  return renderToStaticMarkup(element).match(/class="([^"]*)"/)[1].split(" ");
}

const input = (props) => classes(createElement(Input, { "aria-label": "x", ...props }));
const select = (props) => classes(createElement(Select, { "aria-label": "x", ...props }, createElement("option", null, "jeden úsek")));

test("a time is narrow, a date, a number and a phone a little wider — never the whole screen", () => {
  assert.ok(input({ type: "time" }).includes("w-28") && !input({ type: "time" }).includes("w-full"));
  for (const type of ["date", "number", "tel"]) {
    const got = input({ type });
    assert.ok(got.includes("w-40") && !got.includes("w-full"), `${type}: ${got}`);
  }
});

test("an ordinary field fills its column up to a reasonable width", () => {
  const got = input({});
  assert.ok(got.includes("w-full") && got.includes("max-w-md"), got.join(" "));
});

test("a select is as wide as its options, up to a reasonable width", () => {
  const got = select({});
  assert.ok(got.includes("w-auto") && got.includes("max-w-md") && !got.includes("w-full"), got.join(" "));
});

test("the app may ask for another width — full for a long text", () => {
  assert.deepEqual(input({ width: "full" }).filter((c) => /^(max-|min-)?w-/.test(c)), ["w-full"]);
  assert.deepEqual(select({ width: "xs" }).filter((c) => /^(max-|min-)?w-/.test(c)), ["w-28"]);
});

test("a width the app gives in its classes wins — the kit adds none of its own", () => {
  const got = input({ type: "time", className: "w-64" });
  assert.deepEqual(got.filter((c) => /^(max-|min-)?w-/.test(c)), ["w-64"]);
});

test("the width prop never reaches the element as an attribute", () => {
  assert.ok(!renderToStaticMarkup(createElement(Input, { "aria-label": "x", width: "sm" })).includes('width="'));
});
