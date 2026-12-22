// DEV-858 — a greyed button says on hover why it cannot be used. The buttons of the library ignored the mouse once
// disabled (`disabled:pointer-events-none`), so the browser never showed their `title`: in NEX Inbox 2.3.0 the greyed
// „Načítať firmy“ and „Pripojiť VERTECO“ carried the reason and nobody could see it. The ICC standard: a greyed item
// stays visible with a real `disabled`, has no hover effect, and tells on hover how to make it usable.
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { test } from "node:test";

import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";

import { Button, IconButton } from "../dist/index.js";

const VARIANTS = ["primary", "secondary", "danger", "ghost"];
const SOURCES = new URL("../src/", import.meta.url);

function classOf(html) {
  return html.match(/<button[^>]* class="([^"]*)"/)?.[1] ?? "";
}

function rendered() {
  return VARIANTS.flatMap((variant) => [
    [`Button ${variant}`, renderToStaticMarkup(h(Button, { variant, disabled: true, title: "Najprv uložte kľúč." }, "Pripojiť"))],
    [
      `IconButton ${variant}`,
      renderToStaticMarkup(
        h(IconButton, { variant, disabled: true, title: "Najprv uložte kľúč.", "aria-label": "Pripojiť", icon: "+" }),
      ),
    ],
  ]);
}

test("no part of the library makes a greyed control ignore the mouse", () => {
  const files = readdirSync(SOURCES).filter((name) => /\.(tsx?|css)$/.test(name));
  assert.ok(files.length > 10, "the sources of the library were found");
  const offenders = files.filter((name) =>
    /disabled:pointer-events-none/.test(readFileSync(new URL(name, SOURCES), "utf8")),
  );
  assert.deepEqual(offenders, []);
});

test("a greyed button takes the mouse, shows a no-entry cursor and keeps its reason and its real disabled", () => {
  for (const [name, html] of rendered()) {
    const classes = classOf(html).split(/\s+/);
    assert.ok(!classes.some((c) => c.includes("pointer-events-none")), `${name}: ${classOf(html)}`);
    assert.ok(classes.includes("disabled:cursor-not-allowed"), `${name}: ${classOf(html)}`);
    assert.match(html, / disabled=""/, name);
    assert.match(html, / title="Najprv uložte kľúč\."/, name);
  }
});

test("a greyed button does not change under the mouse — hover and press colour only a usable one", () => {
  for (const [name, html] of rendered()) {
    const interactive = classOf(html)
      .split(/\s+/)
      .filter((c) => /(^|:)(hover|active):/.test(c));
    assert.ok(interactive.length > 0, `${name} has a hover colour`);
    assert.deepEqual(
      interactive.filter((c) => !c.startsWith("enabled:")),
      [],
      `${name}: every hover and press class is for an enabled button`,
    );
  }
  const css = readFileSync(new URL("tokens.css", SOURCES), "utf8");
  const buttonRules = [...css.matchAll(/\.btn[\w-]*\s*\{\s*@apply ([^;]*);/g)].map((m) => m[1]);
  assert.equal(buttonRules.length, 3, "the .btn, .btn-primary and .btn-secondary rules were found");
  for (const rule of buttonRules) {
    assert.deepEqual(
      rule.split(/\s+/).filter((c) => /(^|:)(hover|active):/.test(c) && !c.startsWith("enabled:")),
      [],
      rule,
    );
    assert.ok(rule.includes("disabled:cursor-not-allowed"), rule);
  }
});
