import assert from "node:assert/strict";
import { test } from "node:test";
import { CATALOGUE } from "../catalogue/index.ts";
import { defaultSelection } from "../catalogue/selection.ts";
import type { CatalogueEntry } from "../catalogue/types.ts";
import { calculateQuote } from "./calculate.ts";
import { checkPrices } from "./check.ts";
import { PRICES, quoteFor } from "./index.ts";
import { formatEach, formatSen, parseRinggit, toSen } from "./money.ts";
import type { PriceRule } from "./types.ts";

const specs = { function: "", safeArea: "", bleed: "", artwork: "", leadTime: "" };
const options = [
  {
    id: "size",
    label: "Size",
    choices: [
      { id: "s", label: "Small" },
      { id: "l", label: "Large" },
    ],
  },
  {
    id: "finish",
    label: "Finish",
    choices: [
      { id: "none", label: "None" },
      { id: "matt", label: "Matt" },
    ],
  },
];

// Its own numbers, so changing the demo or adding real prices can't break the maths tests.
const listed: CatalogueEntry = { slug: "flyer", options, quantity: { choices: [100, 200] }, specs };
const listedPrice: PriceRule = {
  slug: "flyer",
  jobFee: "10",
  roundUpTo: "0.01",
  base: { kind: "list", by: "size", totals: { s: { 100: "35", 200: "60.50" }, l: { 100: "50", 200: "90" } } },
  extras: { finish: { matt: { once: "5", each: "0.055", percent: 10 } } },
};
const counted: CatalogueEntry = { slug: "sticker", options, quantity: { min: 1, max: 1000, step: 1 }, specs };
const countedPrice: PriceRule = {
  slug: "sticker",
  jobFee: "20",
  roundUpTo: "0.01",
  base: {
    kind: "rate",
    bands: [
      { above: 0, rate: "0.333" },
      { above: 100, rate: "0.25" },
    ],
  },
  extras: { finish: { matt: { percent: 50 } } },
};
/** Priced by area: a large one counts for 11.63 square feet. */
const areaPrice: PriceRule = {
  ...countedPrice,
  roundUpTo: "1",
  base: {
    kind: "rate",
    perPiece: "4",
    units: { by: "size", count: { s: 8, l: 11.63 } },
    bands: [
      { above: 0, rate: "3" },
      { above: 100, rate: "2" },
    ],
  },
};
const pick = (size: string, finish: string, quantity: number) => ({ options: { size, finish }, quantity });

test("ringgit is read exactly, and typos are refused", () => {
  assert.equal(parseRinggit("12.50"), 125_000);
  assert.equal(parseRinggit("0.0550"), 550);
  assert.equal(parseRinggit("7"), 70_000);
  for (const bad of ["", "RM5", "1,000", "-1", ".5", "1.", "0.12345", "1e3", " 1"]) {
    assert.throws(() => parseRinggit(bad), /isn't a price/, bad);
  }
});

test("anything under a sen is dropped from a line", () => {
  assert.deepEqual([0, 99, 100, 199].map(toSen), [0, 0, 1, 1]);
});

test("amounts are shown in ringgit and sen", () => {
  assert.equal(formatSen(123_456), "RM 1,234.56");
  assert.equal(formatSen(50), "RM 0.50");
});

test("a price per piece shows part of a sen", () => {
  assert.equal(formatEach(32_200, 5000), "RM 0.064");
  assert.equal(formatEach(5_400, 100), "RM 0.54");
  assert.equal(formatEach(6_300, 1), "RM 63.00");
});

test("a price list gives the total for that row and quantity", () => {
  assert.equal(calculateQuote(listed, listedPrice, pick("s", "none", 200)).totalSen, 60_50);
  assert.equal(calculateQuote(listed, listedPrice, pick("l", "none", 100)).totalSen, 50_00);
});

test("a price list without `by` has one row", () => {
  const oneRow: PriceRule = { ...listedPrice, base: { kind: "list", totals: { all: { 100: "35", 200: "60" } } } };
  assert.equal(calculateQuote(listed, oneRow, pick("l", "none", 200)).totalSen, 60_00);
});

test("extras add up: once, per piece, and a percentage of the price without the job fee", () => {
  const quote = calculateQuote(listed, listedPrice, pick("s", "matt", 100));
  // 5.00 once + 100 × 0.055 + 10% of 25.00
  assert.deepEqual(quote.lines, [
    { label: "Base price", sen: 25_00 },
    { label: "Job fee", sen: 10_00 },
    { label: "Finish: Matt", sen: 13_00 },
  ]);
  assert.equal(quote.totalSen, 48_00);
});

test("each rate is only for the units above its step, and the job fee is charged once", () => {
  const total = (quantity: number) => calculateQuote(counted, countedPrice, pick("s", "none", quantity)).totalSen;
  assert.equal(total(1), 20_34);
  assert.equal(total(100), 20_00 + 33_30);
  assert.equal(total(101), 20_00 + 33_30 + 25);
  assert.equal(total(300), 20_00 + 33_30 + 50_00);
});

test("a piece can count for more than one unit", () => {
  const quote = (size: string, quantity: number) => calculateQuote(counted, areaPrice, pick(size, "none", quantity));
  // 4.00 + 11.63 × 3.00 + the fee of 20.00 is 58.89, so 59
  assert.deepEqual(quote("l", 1).lines, [
    { label: "Base price", sen: 38_89 },
    { label: "Job fee", sen: 20_00 },
    { label: "Rounding", sen: 11 },
  ]);
  assert.equal(quote("l", 1).totalSen, 59_00);
  // 20 × 8 is 160 square feet: 100 at 3.00 and 60 at 2.00
  assert.equal(quote("s", 20).totalSen, 80_00 + 300_00 + 120_00 + 20_00);
});

test("the lines always add up to the total, and rounding never takes anything off", () => {
  for (const rule of [countedPrice, areaPrice]) {
    for (let quantity = 1; quantity <= 1000; quantity += 7) {
      const { lines, totalSen } = calculateQuote(counted, rule, pick("l", "matt", quantity));
      assert.equal(
        lines.reduce((sum, line) => sum + line.sen, 0),
        totalSen,
      );
      assert.ok(Number.isSafeInteger(totalSen) && lines.every((line) => line.sen > 0));
    }
  }
});

test("a gap in the prices throws instead of giving a price", () => {
  assert.throws(() => calculateQuote(listed, listedPrice, pick("s", "none", 150)), /no price for s × 150/);
});

test("the prices the site uses have no mistakes", () => {
  assert.deepEqual(checkPrices(PRICES, CATALOGUE), []);
});

for (const entry of CATALOGUE) {
  test(`${entry.slug}: every option can be priced`, () => {
    const start = defaultSelection(entry);
    for (const group of entry.options) {
      for (const choice of group.choices) {
        const result = quoteFor(entry.slug, { ...start, options: { ...start.options, [group.id]: choice.id } });
        assert.ok(result.ok && result.quote.totalSen > 0, `${group.id} ${choice.id}`);
      }
    }
  });
}

test("a request from the browser is checked, and a price it sends is ignored", () => {
  const entry = CATALOGUE[0];
  const start = defaultSelection(entry);
  const fair = quoteFor(entry.slug, start);
  assert.deepEqual(quoteFor(entry.slug, { ...start, totalSen: 1, lines: [] }), fair);
  assert.equal(quoteFor(entry.slug, { ...start, quantity: 0 }).ok, false);
  assert.equal(quoteFor("mug", start).ok, false);
  assert.equal(quoteFor("__proto__", start).ok, false);
});

test("mistakes in the price data are named", () => {
  const broken: PriceRule = {
    ...listedPrice,
    base: { kind: "list", by: "size", totals: { s: { 100: "RM35", 200: "9", 300: "9" }, xl: {} } },
    extras: { finish: { gloss: {}, matt: { percent: 2.5 } }, paper: {} },
  };
  assert.deepEqual(checkPrices([broken, { ...countedPrice, slug: "mug" }], [listed, counted]), [
    "sticker: has no prices",
    'flyer: s × 100: "RM35" isn\'t a price in ringgit, like "12.50"',
    "flyer: s × 200 is less than the job fee",
    "flyer: l × 100 has no price",
    "flyer: l × 200 has no price",
    "flyer: s has a price for 300, which isn't sold",
    'flyer: "xl" isn\'t a row of this price list',
    'flyer: "gloss" isn\'t a choice in finish',
    "flyer: finish matt: the percentage must be a whole number, 0 or more",
    'flyer: extras for "paper", which isn\'t an option group',
    "mug: has prices but isn't in the catalogue",
  ]);
  const gap: PriceRule = {
    ...countedPrice,
    base: {
      kind: "rate",
      units: { by: "size", count: { s: 1.234, xl: 2 } },
      bands: [
        { above: 5, rate: "1" },
        { above: 5, rate: "1" },
      ],
    },
  };
  assert.deepEqual(checkPrices([gap], [counted]), [
    "sticker: the first rate must be for units above 0",
    "sticker: rates must go from small to large",
    "sticker: s needs its units, with up to 2 decimals",
    "sticker: l needs its units, with up to 2 decimals",
    'sticker: "xl" isn\'t a choice in size',
  ]);
  assert.deepEqual(checkPrices([{ ...countedPrice, roundUpTo: "0" }], [counted]), [
    "sticker: totals must round to a sen or more",
  ]);
});
