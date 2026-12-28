import type { BasePrice, PriceRule } from "./types.ts";

/*
 * PLACEHOLDER DATA. Every price here is made up, and round on purpose so nobody
 * mistakes it for a real one. The real rules and prices are still to be decided (DIGI-54).
 *
 * Both ways of pricing are used, so both can be tried. Which one a product uses here
 * follows from its sample quantities, not from a decision.
 */

/** For products sold in fixed quantities. */
const LIST: BasePrice = {
  kind: "list",
  by: "size",
  totals: {
    "size-1": { 100: "100", 250: "200", 500: "300" },
    "size-2": { 100: "200", 250: "400", 500: "600" },
  },
};

/** For products sold in any quantity. */
const EACH: BasePrice = {
  kind: "each",
  setup: "10",
  bands: [
    { from: 1, each: "10" },
    { from: 100, each: "5" },
    { from: 1000, each: "1" },
  ],
};

const flat = (slug: string, base: BasePrice): PriceRule => ({
  slug,
  base,
  extras: {
    // A price list already has a row per size.
    ...(base.kind === "each" && { size: { "size-2": { percent: 100 } } }),
    material: { "material-2": { percent: 10 } },
    finishing: { "finishing-2": { once: "10", each: "0.10" } },
  },
});

const multipage = (slug: string): PriceRule => {
  const rule = flat(slug, EACH);
  return {
    ...rule,
    extras: {
      ...rule.extras,
      pages: { "pages-2": { each: "2" } },
      cover: { "cover-2": { each: "1" } },
      binding: { "binding-2": { each: "1" } },
    },
  };
};

export const SAMPLE_PRICES: PriceRule[] = [
  flat("flyer", LIST),
  flat("name-card", LIST),
  flat("sticker", EACH),
  flat("banner", EACH),
  flat("bunting", EACH),
  flat("wall-sticker", EACH),
  multipage("corporate-profile"),
  flat("invitation-card", LIST),
  multipage("guest-book"),
  flat("brochure", LIST),
  multipage("booklet"),
  multipage("book"),
];
