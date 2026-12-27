import type { PriceRule } from "./types.ts";

/*
 * PLACEHOLDER DATA. Every price here is made up, and round on purpose so nobody
 * mistakes it for a real one. The real rules and prices are still to be decided (DIGI-54).
 */
export const SAMPLE_PRICES: PriceRule[] = [
  {
    slug: "flyer",
    base: {
      kind: "list",
      by: "size",
      totals: {
        a5: { 100: "100", 250: "200", 500: "300" },
        a4: { 100: "200", 250: "400", 500: "600" },
      },
    },
    extras: {
      material: { "paper-2": { percent: 10 } },
      finishing: { "finish-1": { once: "10", each: "0.10" } },
    },
  },
  {
    slug: "booklet",
    base: {
      kind: "each",
      setup: "100",
      bands: [
        { from: 10, each: "10" },
        { from: 100, each: "8" },
      ],
    },
    extras: {
      size: { a4: { percent: 50 } },
      pages: { "16": { each: "2" } },
      material: { "paper-2": { percent: 10 } },
      cover: { "cover-1": { each: "1" } },
      binding: { "binding-2": { each: "1" } },
    },
  },
  {
    slug: "sticker",
    base: {
      kind: "each",
      setup: "10",
      bands: [
        { from: 1, each: "1" },
        { from: 100, each: "0.50" },
        { from: 1000, each: "0.10" },
      ],
    },
    extras: {
      size: { large: { percent: 100 } },
      material: { "material-2": { each: "0.05" } },
    },
  },
];
