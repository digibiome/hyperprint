import type { CatalogueEntry } from "../catalogue/types.ts";
import type { Quote } from "../pricing/types.ts";
import type { Order, OrderItem, Status } from "./types.ts";

/** Turn a quote into an order item, with the names as they are today. */
export function createItem(product: string, entry: CatalogueEntry, quote: Quote, name = product): OrderItem {
  return {
    product,
    name,
    options: entry.options.map((group) => {
      const choice = group.choices.find((c) => c.id === quote.selection.options[group.id]);
      if (!choice) throw new Error(`${entry.slug}: the quote has no known choice for ${group.label}`);
      return { label: group.label, choice: choice.label };
    }),
    quote,
  };
}

export function createOrder(id: string, items: OrderItem[], statuses: Status[], now: Date): Order {
  if (items.length === 0) throw new Error("An order needs at least one item");
  return { id, items, history: [{ status: statuses[0].id, at: now.toISOString() }] };
}

export function currentStatus(order: Order): string {
  return order.history[order.history.length - 1].status;
}

export function orderTotalSen(order: Order): number {
  return order.items.reduce((sum, item) => sum + item.quote.totalSen, 0);
}

/** The order with a new status added to its history. Throws when the order can't go there from where it is. */
export function moveOrder(order: Order, to: string, statuses: Status[], now: Date): Order {
  const from = currentStatus(order);
  if (!statuses.find((s) => s.id === from)?.next.includes(to))
    throw new Error(`Order ${order.id} can't go from ${from} to ${to}`);
  return { ...order, history: [...order.history, { status: to, at: now.toISOString() }] };
}
