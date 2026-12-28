import type { Selection } from "../catalogue/types.ts";

/** Ringgit as text, with up to 4 decimals: "12.50". */
export type Ringgit = string;

/**
 * Two ways to price a product. Which one each product uses is still to be decided (DIGI-54).
 *
 *   list  a printed price list: the full price per quantity, job fee included. With `by` there is
 *         a row per choice of that option group, without it there is one row called "all".
 *         Only for products with a fixed list of quantities.
 *   rate  a fee per piece, if any, plus a rate per unit. A unit is a piece, unless `units` says how
 *         many each piece counts for: square feet for a banner, pages for a book.
 *         Rates work like income tax: each one is only for the units above its step, so a bigger
 *         order never costs less than a smaller one.
 */
export type BasePrice =
  | { kind: "list"; by?: string; totals: Record<string, Record<number, Ringgit>> }
  | { kind: "rate"; perPiece?: Ringgit; units?: Units; bands: { above: number; rate: Ringgit }[] };

/** Units per piece, by choice id of one option group. Up to 2 decimals. */
export type Units = { by: string; count: Record<string, number> };

/** What a choice adds: once per item in the bag, per piece, and as a percentage of the base price without the job fee. */
export type Extra = { once?: Ringgit; each?: Ringgit; percent?: number };

export type PriceRule = {
  slug: string;
  /** Charged once per item in the bag, however many pieces it is for. */
  jobFee: Ringgit;
  /** The total goes up to the next multiple of this: "1" for whole ringgit, "0.01" for whole sen. */
  roundUpTo: Ringgit;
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
