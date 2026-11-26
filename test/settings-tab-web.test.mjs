// DEV-523 — Nastavenia of an app with a web have the tab of the web's accounts: the requests the admin decides and the
// accounts switched off or on. The tab's name is nex-shared's, in the person's language, like every other tab. Runs on
// the built bundle.
import assert from "node:assert/strict";
import { test } from "node:test";

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";

import { SettingsShell } from "../dist/index.js";

function tabs(config) {
  const html = renderToStaticMarkup(
    createElement(SettingsShell, { config, currentUserRole: "admin", panels: { web: createElement("p", null, "obsah") } }),
  );
  return [...html.matchAll(/role="tab"[^>]*>([^<]*)</g)].map((m) => m[1]);
}

test("an app with a web has the tab of its accounts, named by the kit", () => {
  assert.deepEqual(tabs({ tabs: ["system", "web", "sessions"], labels: {} }), ["Systém", "Kontá webu", "Relácie"]);
});

test("an app may still name it its own way", () => {
  assert.deepEqual(tabs({ tabs: ["web"], labels: { web: "Kňazi" } }), ["Kňazi"]);
});
