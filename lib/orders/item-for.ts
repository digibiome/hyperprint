import { getCatalogueEntry } from "../catalogue/index.ts";
import { MAX_NAME_LENGTH } from "../bag/bag.ts";
import { quoteFor } from "../pricing/index.ts";
import { getProduct } from "../products.ts";
import { createItem } from "./order.ts";
import type { OrderItem } from "./types.ts";

/** What the browser asks a price for. None of it is trusted. */
export type ItemRequest = { slug: string; selection: unknown; name?: string };

export type ItemResult = { ok: true; item: OrderItem } | { ok: false; problems: string[] };

/** Check a customised product from the browser, and turn it into an order item at today's price. */
export function itemFor({ slug, selection, name }: ItemRequest): ItemResult {
  const result = quoteFor(slug, selection);
  if (!result.ok) return result;

  const product = getProduct(slug)!.label.replace("\n", " ");
  const ownName = typeof name === "string" ? name.trim().slice(0, MAX_NAME_LENGTH) : "";
  return { ok: true, item: createItem(product, getCatalogueEntry(slug)!, result.quote, ownName || product) };
}
