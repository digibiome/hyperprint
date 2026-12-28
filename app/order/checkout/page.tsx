import { notFound } from "next/navigation";
import Checkout from "@/components/checkout";
import { isLiveSite } from "@/lib/is-live-site";

export default function CheckoutPage() {
  if (isLiveSite) notFound();

  return (
    <main className="grid content-start">
      <Checkout />
    </main>
  );
}
