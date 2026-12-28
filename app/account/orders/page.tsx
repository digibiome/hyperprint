import { headers } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { isLiveSite } from "@/lib/is-live-site";
import { SAMPLE_ORDERS } from "@/lib/orders/sample";
import OrderTable from "./_components/order-table";

/**
 * PLACEHOLDER, unstyled: the design is DIGI-56. Everyone sees the same made-up orders,
 * because orders aren't stored yet.
 */
export default async function OrdersPage() {
  if (isLiveSite) notFound();
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) redirect("/account/login");

  return (
    <main className="grid content-start gap-4 p-6">
      <h1 className="text-2xl font-bold">Orders</h1>
      <p>Placeholder orders. None of these are real.</p>
      <OrderTable orders={SAMPLE_ORDERS} />
    </main>
  );
}
