import type { BasePrice, PriceRule } from "./types.ts";

/*
 * DEMO DATA, agreed on 28 December 2026. Prices in ringgit, before delivery.
 * The real rules and prices are still to be decided (DIGI-54).
 *
 * To change a price, edit it here. demo.test.ts holds the totals these should give.
 */

const demo = (slug: string, base: BasePrice, extras: PriceRule["extras"] = {}): PriceRule => ({
  slug,
  jobFee: "12",
  roundUpTo: "1",
  base,
  extras,
});

export const DEMO_PRICES: PriceRule[] = [
  demo(
    "flyer",
    { kind: "list", totals: { all: { 100: "54", 250: "83", 500: "130", 1000: "232", 2000: "449", 5000: "1100" } } },
    { size: { a4: { percent: 65 } }, sides: { two: { percent: 55 } }, material: { "art-157gsm": { percent: 12 } } },
  ),
  demo(
    "name-card",
    { kind: "list", totals: { all: { 100: "28", 200: "41", 300: "54", 500: "80", 1000: "144", 2000: "273" } } },
    {
      material: { "card-310gsm": { percent: 10 } },
      finishing: { "matt-spot-uv": { once: "20", each: "0.02" } },
      corners: { rounded: { once: "5", each: "0.03" } },
    },
  ),
  demo(
    "sticker",
    { kind: "list", totals: { all: { 50: "18", 100: "23", 250: "33", 500: "49", 1000: "76", 5000: "322" } } },
    { size: { "100x100mm": { percent: 150 } }, finishing: { laminated: { percent: 45 } } },
  ),
  demo("banner", {
    kind: "rate",
    units: { by: "size", count: { "2x4ft": 8, "3x6ft": 18, "3x10ft": 30, "4x10ft": 40 } },
    bands: [
      { above: 0, rate: "1.7" },
      { above: 100, rate: "1.5" },
      { above: 500, rate: "1.3" },
      { above: 1000, rate: "1.2" },
    ],
  }),
  demo(
    "bunting",
    {
      kind: "rate",
      perPiece: "4",
      units: { by: "size", count: { "2x5ft": 10, "2x6ft": 12, "3x6ft": 18 } },
      bands: [
        { above: 0, rate: "1.1" },
        { above: 100, rate: "1.05" },
        { above: 500, rate: "1" },
        { above: 1000, rate: "0.95" },
      ],
    },
    { stand: { "t-stand": { each: "35" } } },
  ),
  demo(
    "wall-sticker",
    {
      kind: "rate",
      units: { by: "size", count: { "90x120cm": 11.63, "4x10ft": 40, "8x10ft": 80 } },
      bands: [
        { above: 0, rate: "3" },
        { above: 100, rate: "2.8" },
        { above: 500, rate: "2.6" },
        { above: 1000, rate: "2.4" },
      ],
    },
    { material: { "vinyl-removable": { percent: 75 } } },
  ),
  demo("corporate-profile", {
    kind: "rate",
    perPiece: "3",
    units: { by: "pages", count: { "16": 16, "32": 32 } },
    bands: [
      { above: 0, rate: "0.7" },
      { above: 200, rate: "0.45" },
      { above: 1000, rate: "0.3" },
      { above: 5000, rate: "0.25" },
    ],
  }),
  demo("invitation-card", {
    kind: "list",
    totals: { all: { 50: "57", 100: "102", 200: "157", 300: "212", 500: "292", 1000: "492" } },
  }),
  demo("guest-book", {
    kind: "rate",
    bands: [
      { above: 0, rate: "46" },
      { above: 4, rate: "38" },
      { above: 19, rate: "30" },
      { above: 50, rate: "28" },
    ],
  }),
  demo(
    "brochure",
    { kind: "list", totals: { all: { 50: "62", 100: "112", 300: "249", 500: "405", 1000: "796", 3000: "2357" } } },
    { fold: { three: { percent: 20 } } },
  ),
  demo(
    "booklet",
    {
      kind: "rate",
      perPiece: "2",
      units: { by: "pages", count: { "16": 16, "32": 32 } },
      bands: [
        { above: 0, rate: "0.5" },
        { above: 200, rate: "0.26" },
        { above: 1000, rate: "0.2" },
        { above: 5000, rate: "0.15" },
      ],
    },
    { material: { "art-157gsm": { percent: 5 } } },
  ),
  demo("book", {
    kind: "rate",
    perPiece: "4.5",
    units: { by: "pages", count: { "80": 80, "100": 100, "160": 160 } },
    bands: [
      { above: 0, rate: "0.16" },
      { above: 1000, rate: "0.09" },
      { above: 5000, rate: "0.03" },
    ],
  }),
];
