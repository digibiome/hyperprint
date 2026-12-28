import { createBrowserStore } from "../browser-store";
import type { Order } from "./types";

/**
 * DEMO. The last order that was pretend-paid, kept in this browser for the upload step.
 * Real orders go in the database instead: see ./store.ts.
 */
export const demoOrderStore = createBrowserStore("hyperprint-demo-order", (stored) =>
  isOrder(stored) ? stored : undefined,
);

/** Enough to show it safely. It came from our own server, and nothing is charged from it. */
function isOrder(value: unknown): value is Order {
  const order = value as Order | null;
  return (
    typeof order?.id === "string" &&
    Array.isArray(order.items) &&
    order.items.every((item) => typeof item?.name === "string" && Array.isArray(item.options) && item.quote?.selection)
  );
}
