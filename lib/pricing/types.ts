import type { Selection } from "../catalogue/types.ts";

/** Ringgit as text, with up to 4 decimals: "12.50". */
export type Ringgit = string;

/**
 * Two ways to price a product. Which one each product uses is still to be decided (DIGI-54).
 *
 *   list  a printed price list: one total per quantity, with a row per choice of one option group.
 *         Only for products with a fixed list of quantities.
 *   each  a price per piece that depends on how many are ordered, plus a one-time setup charge.
 *         Every piece gets the price of the band the quantity falls in.
 */
export type BasePrice =
  | { kind: "list"; by: string; totals: Record<string, Record<number, Ringgit>> }
  | { kind: "each"; setup: Ringgit; bands: { from: number; each: Ringgit }[] };

/** What a choice adds: once per order, per piece, and as a percentage of the base price. */
export type Extra = { once?: Ringgit; each?: Ringgit; percent?: number };

export type PriceRule = {
  slug: string;
  base: BasePrice;
  /** By option group id, then choice id. A choice that isn't listed adds nothing. */
  extras: Record<string, Record<string, Extra>>;
};

export type QuoteLine = { label: string; sen: number };

/**
 * A worked-out price, with everything it was based on. It can be stored as it is, so
 * a locked quote or an order keeps its price when the rules change later.
 */
export type Quote = {
  slug: string;
  selection: Selection;
  lines: QuoteLine[];
  totalSen: number;
};
