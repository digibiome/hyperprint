import { CATALOGUE } from "../catalogue/index.ts";
import { defaultSelection } from "../catalogue/selection.ts";
import { calculateQuote } from "../pricing/calculate.ts";
import { PRICES } from "../pricing/index.ts";
import { getProduct } from "../products.ts";
import { createItem, createOrder, moveOrder } from "./order.ts";
import { STATUSES } from "./statuses.ts";
import type { Order, OrderItem } from "./types.ts";

/*
 * PLACEHOLDER DATA. Made-up orders, so the list has something to show: a new one with
 * every sample product in it, one in progress and one done.
 */

const items: OrderItem[] = CATALOGUE.map((entry) => {
  const rule = PRICES.find((r) => r.slug === entry.slug)!;
  const label = getProduct(entry.slug)!.label.replace("\n", " ");
  return createItem(label, entry, calculateQuote(entry, rule, defaultSelection(entry)));
});

const day = (n: number) => new Date(Date.UTC(2026, 0, n, 4));

const received = createOrder("SAMPLE-3", items, STATUSES, day(9));
const working = moveOrder(
  createOrder("SAMPLE-2", items.slice(0, 1), STATUSES, day(5)),
  "sample-working",
  STATUSES,
  day(6),
);
const done = ["sample-working", "sample-done"].reduce(
  (order, status, i) => moveOrder(order, status, STATUSES, day(2 + i)),
  createOrder("SAMPLE-1", items.slice(1, 2), STATUSES, day(1)),
);

/** Newest first. */
export const SAMPLE_ORDERS: Order[] = [received, working, done];
