"use server";

import { MAX_LINES } from "./bag/bag";
import { itemFor, type ItemRequest, type ItemResult } from "./orders/item-for";

/** The bag's lines at today's prices, in the order they were asked for. */
export async function getItems(requests: ItemRequest[]): Promise<ItemResult[]> {
  return requests.slice(0, MAX_LINES).map(itemFor);
}
