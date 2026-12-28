import type { Selection } from "../catalogue/types.ts";

/**
 * One customised product in the bag. It holds what was picked and never a price:
 * the server works that out each time, so an old bag can't keep an old price.
 */
export type BagLine = {
  id: string;
  /** The product, as in lib/products.ts. */
  slug: string;
  /** What the customer calls it. */
  name: string;
  selection: Selection;
  /** Only ticked lines go to checkout. */
  ticked: boolean;
};
