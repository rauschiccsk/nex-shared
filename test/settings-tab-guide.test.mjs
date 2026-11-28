// DEV-535 — Nastavenia of an app with Sprievodca have its tab: how well the guide works, for the admin. The tab's name is
// nex-shared's, in the person's language, like every other tab. Runs on the built bundle.
import assert from "node:assert/strict";
import { test } from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";

import { SettingsShell } from "../dist/index.js";

function tabs(config) {
  const html = renderToStaticMarkup(
    createElement(SettingsShell, { config, currentUserRole: "admin", panels: { guide: createElement("p", null, "obsah") } }),
  );
  return [...html.matchAll(/role="tab"[^>]*>([^<]*)</g)].map((m) => m[1]);
}

test("an app with Sprievodca has its tab, named by the kit", () => {
  assert.deepEqual(tabs({ tabs: ["system", "guide", "sessions"], labels: {} }), ["Systém", "Sprievodca", "Relácie"]);
});

test("an app may still name it its own way", () => {
  assert.deepEqual(tabs({ tabs: ["guide"], labels: { guide: "Pomocník" } }), ["Pomocník"]);
});
