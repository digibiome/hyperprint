"use server";

import { randomBytes } from "node:crypto";
import { MAX_LINES } from "./bag/bag";
import { itemFor, type ItemRequest } from "./orders/item-for";
import { createOrder } from "./orders/order";
import { STATUSES } from "./orders/statuses";
import type { Order } from "./orders/types";

/**
 * DEMO, instead of a payment: turns the checked-out lines into an order at today's prices.
 * Nothing is charged, stored or sent. Undefined when a line can't be ordered any more.
 */
export async function placeDemoOrder(requests: ItemRequest[]): Promise<Order | undefined> {
  const results = requests.slice(0, MAX_LINES).map(itemFor);
  const items = results.flatMap((result) => (result.ok ? [result.item] : []));
  if (items.length === 0 || items.length < results.length) return undefined;
  return createOrder(`DEMO-${randomBytes(3).toString("hex").toUpperCase()}`, items, STATUSES, new Date());
}
