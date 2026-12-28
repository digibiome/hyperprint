import { headers } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { isLiveSite } from "@/lib/is-live-site";
import { SAMPLE_ORDERS } from "@/lib/orders/sample";
import { listOrders } from "@/lib/orders/store";
import OrderTable from "./_components/order-table";

/**
 * PLACEHOLDER, unstyled: the design is DIGI-56. Shows the customer's stored orders, or
 * made-up ones while they have none, because checkout can't create any yet.
 */
export default async function OrdersPage() {
  if (isLiveSite) notFound();
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) redirect("/account/login");
  // The order tables aren't in any database yet (db/migrations/0001_orders.sql). Until they are, show the made-up orders.
  const stored = await listOrders(session.user.id).catch((error) => {
    console.error("Couldn't read the stored orders", error);
    return [];
  });

  return (
    <main className="grid content-start gap-4 p-6">
      <h1 className="text-2xl font-bold">Orders</h1>
      {stored.length === 0 && <p>Placeholder orders. None of these are real.</p>}
      <OrderTable orders={stored.length > 0 ? stored : SAMPLE_ORDERS} />
    </main>
  );
}
