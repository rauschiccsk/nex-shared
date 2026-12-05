// DEV-641 — edit and delete at the end of a table row are the pencil and the bin of Používatelia, in every app. The
// Director, 05.12.2026, at NEX Manager 1.9.0 whose Moduly screen drew them as text links: „úpravy a mazanie vždy dávame
// ako malé ikony. Chcem mať jednotný dizajn, preto všade chcem mať rovnako“.
import assert from "node:assert/strict";
import { test } from "node:test";

import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";

import { I18nProvider, RowDeleteButton, RowEditButton, UsersPanel } from "../dist/index.js";

const PENCIL = 'd="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"';
const BIN = 'd="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"';

function render(element, language = "sk") {
  return renderToStaticMarkup(h(I18nProvider, { language }, element));
}

function attribute(html, name) {
  return html.match(new RegExp(`<button[^>]* ${name}="([^"]*)"`))?.[1] ?? null;
}

test("the pencil edits and the bin deletes — one icon each, red on hover only for the bin", () => {
  const edit = render(h(RowEditButton));
  const remove = render(h(RowDeleteButton));

  assert.ok(edit.includes(PENCIL) && !edit.includes(BIN));
  assert.ok(remove.includes(BIN) && !remove.includes(PENCIL));
  assert.match(attribute(edit, "class"), /hover:text-\[var\(--color-text-primary\)\]/);
  assert.match(attribute(remove, "class"), /hover:text-\[var\(--color-status-error\)\]/);
  assert.equal(attribute(edit, "type"), "button");
});

test("each is named on hover and for a screen reader in the app's language", () => {
  const names = (language) =>
    [h(RowEditButton), h(RowDeleteButton)].map((element) => {
      const html = render(element, language);
      return [attribute(html, "title"), attribute(html, "aria-label")];
    });

  assert.deepEqual(names("sk"), [["Upraviť", "Upraviť"], ["Vymazať", "Vymazať"]]);
  assert.deepEqual(names("hu"), [["Szerkesztés", "Szerkesztés"], ["Törlés", "Törlés"]]);
  assert.deepEqual(names("en"), [["Edit", "Edit"], ["Delete", "Delete"]]);
});

test("an app may name the action more precisely, and a refused delete keeps its reason on hover", () => {
  const html = render(h(RowDeleteButton, { label: "Vymazať modul", disabled: true, title: "Modul spúšťajú ľudia." }));

  assert.equal(attribute(html, "aria-label"), "Vymazať modul");
  assert.equal(attribute(html, "title"), "Modul spúšťajú ľudia.");
  assert.match(html, /<button[^>]* disabled=""/);
});

test("Používatelia draw every row's edit and delete with these very buttons", () => {
  const people = [
    { id: "u1", username: "anna", email: "a@firma.sk", role: "admin", is_active: true, created_at: "x", updated_at: "x" },
    { id: "u2", username: "bela", email: "b@firma.sk", role: "user", is_active: true, created_at: "x", updated_at: "x" },
  ];
  const noop = async () => {};
  const panel = render(
    h(UsersPanel, {
      users: people,
      roleOptions: [
        { value: "admin", label: "Správca" },
        { value: "user", label: "Používateľ" },
      ],
      canManage: true,
      fieldSchema: { fields: [], passwordMinLength: 8 },
      onCreate: noop,
      onUpdate: noop,
      onDelete: noop,
      onChangePassword: noop,
      onToggleActive: noop,
    }),
  );
  const count = (part) => panel.split(part).length - 1;

  assert.equal(count(render(h(RowEditButton))), people.length);
  assert.equal(count(render(h(RowDeleteButton))), people.length);
  assert.equal(count(PENCIL), people.length);
  assert.equal(count(BIN), people.length);
});
