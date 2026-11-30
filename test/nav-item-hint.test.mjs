// DEV-563 — a menu entry says on hover what it is for, after its name; also in a collapsed sidebar. A disabled entry
// keeps saying why it is disabled. Director 30.11.2026: „Chcem, aby z prvého pohľadu bola jasná na čo vlastne môže
// slúžiť daná funkcia.“ Runs on the built bundle (dist/index.js) — exactly what an app installs.
import assert from "node:assert/strict";
import { test } from "node:test";

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";

import { NavItem, Sidebar } from "../dist/index.js";

const HINT = "Navrhne s tebou nový projekt alebo zmenu existujúceho projektu a napíše zadanie.";
const NAMED = `Projektant — ${HINT}`;

/** Every title in the markup, in order. */
const titles = (html) => [...html.matchAll(/title="([^"]*)"/g)].map((m) => m[1]);

/** The titles of the entry only — the collapsed sidebar's expand toggle is a button before it. */
const entryTitles = (html) => titles(html.slice(html.lastIndexOf("<button")));

const item = (props) => createElement(NavItem, { icon: null, label: "Projektant", onClick: () => {}, ...props });

test("an entry with a hint says its name and what it is for on the whole row and on its label", () => {
  const html = renderToStaticMarkup(item({ hint: HINT }));
  assert.deepEqual(titles(html), [NAMED, NAMED]);
});

test("an entry without a hint names only its cut label, as before", () => {
  const html = renderToStaticMarkup(item({}));
  assert.deepEqual(titles(html), ["Projektant"]);
});

test("a disabled entry says why it is disabled, not what it is for", () => {
  const html = renderToStaticMarkup(item({ hint: HINT, disabled: true, disabledTitle: "Najprv vyber projekt." }));
  assert.deepEqual(titles(html), ["Najprv vyber projekt."]);
});

test("in a collapsed sidebar the entry still says its name and what it is for", () => {
  const html = renderToStaticMarkup(
    createElement(Sidebar, { collapsed: true, onToggleCollapse: () => {} }, item({ hint: HINT })),
  );
  assert.ok(!html.includes(">Projektant<"), "the collapsed rail shows no label");
  assert.deepEqual(entryTitles(html), [NAMED]);
});
