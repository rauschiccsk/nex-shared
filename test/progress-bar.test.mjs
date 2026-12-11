// DEV-730 — the one progress bar of the cockpit and the apps: green with the percentage, red when the work failed.
// 11.12.2026 the Director at NEX Inbox's sample check: „…indikátor by som chcel zelenou farbou a s percentami ako už
// máme vo viacerých miestach“. Runs on the built bundle.
import assert from "node:assert/strict";
import { test } from "node:test";

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";

import { ProgressBar } from "../dist/index.js";

const bar = (props) => renderToStaticMarkup(createElement(ProgressBar, { name: "Skúška", label: "Hotové 4 zo 14", ...props }));

test("the bar says what is done and the percentage, and fills green", () => {
  const html = bar({ percent: (4 / 14) * 100 });

  assert.match(html, />Hotové 4 zo 14</);
  assert.match(html, />29 %</);
  assert.match(html, /role="progressbar"[^>]*aria-valuenow="29"/);
  assert.match(html, /data-fill="done"[^>]*from-\[var\(--color-status-success\)\]/);
  assert.match(html, /width:29%/);
});

test("a failed work fills red, and the percentage stays within 0–100", () => {
  assert.match(bar({ percent: 100, failed: true }), /data-fill="failed"[^>]*bg-\[var\(--color-status-error\)\]/);
  assert.match(bar({ percent: 140 }), />100 %</);
  assert.match(bar({ percent: -3 }), />0 %</);
});
