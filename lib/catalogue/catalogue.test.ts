import assert from "node:assert/strict";
import { test } from "node:test";
import { PRODUCTS } from "../products.ts";
import { checkCatalogue } from "./check.ts";
import { CATALOGUE } from "./index.ts";
import { defaultSelection, isQuantityAllowed, parseSelection } from "./selection.ts";
import type { CatalogueEntry } from "./types.ts";

const specs = { function: "", safeArea: "", bleed: "", artwork: "", leadTime: "" };
const card: CatalogueEntry = {
  slug: "name-card",
  options: [
    {
      id: "size",
      label: "Size",
      choices: [
        { id: "s", label: "S" },
        { id: "m", label: "M" },
      ],
    },
    { id: "finish", label: "Finish", advanced: true, choices: [{ id: "none", label: "None" }] },
  ],
  quantity: { min: 50, max: 200, step: 50 },
  specs,
};

test("the catalogue the site uses has no mistakes", () => {
  assert.deepEqual(
    checkCatalogue(
      CATALOGUE,
      PRODUCTS.map((p) => p.slug),
    ),
    [],
  );
});

test("every product on the homepage can be ordered", () => {
  assert.deepEqual(
    CATALOGUE.map((entry) => entry.slug),
    PRODUCTS.map((p) => p.slug),
  );
});

test("every product in the catalogue starts on a selection that can be ordered", () => {
  for (const entry of CATALOGUE) {
    const selection = defaultSelection(entry);
    assert.deepEqual(parseSelection(entry, selection), { ok: true, selection }, entry.slug);
  }
});

test("the default is the first choices and the smallest quantity", () => {
  assert.deepEqual(defaultSelection(card), { options: { size: "s", finish: "none" }, quantity: 50 });
  assert.equal(defaultSelection({ ...card, quantity: { choices: [500, 100] } }).quantity, 100);
});

test("quantities follow the rule", () => {
  const range = { min: 50, max: 200, step: 50 };
  for (const ok of [50, 100, 200]) assert.equal(isQuantityAllowed(range, ok), true, String(ok));
  for (const bad of [0, 49, 75, 250, -50, 100.5, NaN, Infinity])
    assert.equal(isQuantityAllowed(range, bad), false, String(bad));
  assert.equal(isQuantityAllowed({ choices: [100, 250] }, 250), true);
  assert.equal(isQuantityAllowed({ choices: [100, 250] }, 150), false);
});

test("a selection from the browser needs a known choice for every group", () => {
  const problems = (input: unknown) => {
    const parsed = parseSelection(card, input);
    return parsed.ok ? [] : parsed.problems;
  };
  assert.deepEqual(problems({ options: { size: "m", finish: "none" }, quantity: 100 }), []);
  assert.deepEqual(problems({ options: { size: "xl", finish: "none" }, quantity: 100 }), ["Pick one: Size"]);
  assert.deepEqual(problems({ options: { size: "m" }, quantity: 100 }), ["Pick one: Finish"]);
  assert.deepEqual(problems({ options: { size: "m", finish: "none", rush: "yes" }, quantity: 100 }), [
    "Unknown option: rush",
  ]);
  assert.deepEqual(problems({ options: { size: "m", finish: "none" }, quantity: 60 }), [
    "Quantity: 50 to 200, in steps of 50",
  ]);
});

test("junk from the browser is refused, not thrown on", () => {
  for (const junk of [
    null,
    undefined,
    "x",
    1,
    [],
    {},
    { options: null },
    { options: [] },
    { options: { size: {} }, quantity: "50" },
  ]) {
    assert.equal(parseSelection(card, junk).ok, false, JSON.stringify(junk));
  }
  const inherited = { options: Object.create({ size: "s", finish: "none" }), quantity: 50 };
  assert.equal(parseSelection(card, inherited).ok, false);
});

test("mistakes in the catalogue data are named", () => {
  const broken: CatalogueEntry = {
    slug: "mug",
    options: [
      { id: "size", label: "Size", choices: [] },
      {
        id: "size",
        label: "Size",
        choices: [
          { id: "a", label: "A" },
          { id: "a", label: "A" },
        ],
      },
    ],
    quantity: { min: 10, max: 25, step: 10 },
    specs,
  };
  assert.deepEqual(checkCatalogue([broken, broken], ["name-card"]).slice(0, 6), [
    "mug: listed more than once",
    "mug: not a product in lib/products.ts",
    'mug: two option groups called "size"',
    'mug: "size" has no choices',
    'mug: "size" has two choices called "a"',
    "mug: the quantity rule can't be met",
  ]);
});
