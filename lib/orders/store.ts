import { asc, desc, eq, inArray } from "drizzle-orm";
import { db } from "@/db";
import * as schema from "@/db/schema";
import type { Order } from "./types";

/** Store a new order for a customer: all of it, or nothing if any part fails. */
export async function saveOrder(userId: string, order: Order): Promise<void> {
  await db.transaction(async (tx) => {
    await tx.insert(schema.order).values({ id: order.id, userId, createdAt: new Date(order.history[0].at) });
    await tx
      .insert(schema.orderItem)
      .values(order.items.map((item, position) => ({ orderId: order.id, position, item })));
    await tx
      .insert(schema.orderStatusChange)
      .values(
        order.history.map(({ status, at }, position) => ({ orderId: order.id, position, status, at: new Date(at) })),
      );
  });
}

/** One customer's orders, newest first. */
export async function listOrders(userId: string): Promise<Order[]> {
  const orders = await db
    .select({ id: schema.order.id })
    .from(schema.order)
    .where(eq(schema.order.userId, userId))
    .orderBy(desc(schema.order.createdAt));
  if (orders.length === 0) return [];

  const ids = orders.map((o) => o.id);
  const { orderItem, orderStatusChange } = schema;
  const [items, changes] = await Promise.all([
    db.select().from(orderItem).where(inArray(orderItem.orderId, ids)).orderBy(asc(orderItem.position)),
    db
      .select()
      .from(orderStatusChange)
      .where(inArray(orderStatusChange.orderId, ids))
      .orderBy(asc(orderStatusChange.position)),
  ]);

  return orders.map(({ id }) => ({
    id,
    items: items.filter((i) => i.orderId === id).map((i) => i.item),
    history: changes.filter((c) => c.orderId === id).map((c) => ({ status: c.status, at: c.at.toISOString() })),
  }));
}
