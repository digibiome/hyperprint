import type { Quote } from "../pricing/types.ts";

/** A status an order can be in. `next` lists the statuses it can move to; an empty list means the order is finished. */
export type Status = { id: string; label: string; next: string[] };

/** One product in an order. The names are copied in, so an old order still reads the same after the catalogue changes. */
export type OrderItem = {
  product: string;
  /** What the customer calls it. The product's name, unless they changed it in the bag. */
  name: string;
  options: { label: string; choice: string }[];
  /** The price the customer agreed to. It's never worked out again. */
  quote: Quote;
};

/** `at` is an ISO date. */
export type StatusChange = { status: string; at: string };

export type Order = {
  id: string;
  items: OrderItem[];
  /** Oldest first. The last one is the current status. */
  history: StatusChange[];
};
