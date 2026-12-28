"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import ItemTable from "@/components/item-table";
import OrderSteps from "@/components/order-steps";
import OrderTotal from "@/components/order-total";
import { removeLines } from "@/lib/bag/bag";
import { bagStore } from "@/lib/bag/store";
import { useItems } from "@/lib/bag/use-items";
import { demoOrderStore } from "@/lib/orders/demo-order";
import { goToStep } from "@/lib/orders/go-to-step";
import { placeDemoOrder } from "@/lib/place-demo-order";
import DemoPayment from "./demo-payment";

/** PLACEHOLDER, unstyled: the design is DIGI-55. The ticked lines, read-only, then an email and a pretend payment. */
export default function Checkout({ isDialog }: { isDialog?: boolean }) {
  const router = useRouter();
  const bag = bagStore.useValue();
  const ticked = (bag ?? []).filter((line) => line.ticked);
  const { itemOf, failed, retry } = useItems(ticked);
  const [step, setStep] = useState<"review" | "payment" | "paid">("review");
  const [email, setEmail] = useState("");

  const lines = ticked.map((line) => ({ ...line, result: itemOf(line) })).filter((line) => line.result?.ok !== false);
  const isPriced = lines.every((line) => line.result);
  const total = lines.reduce((sum, { result }) => sum + (result?.ok ? result.item.quote.totalSen : 0), 0);

  async function pay() {
    const order = await placeDemoOrder(lines.map(({ slug, selection, name }) => ({ slug, selection, name })));
    if (!order) throw new Error("A line can't be ordered any more");
    setStep("paid");
    demoOrderStore.set(order);
    const paid = lines.map((line) => line.id);
    bagStore.set(removeLines(bagStore.get(), paid));
    goToStep("/order/upload", router, isDialog);
  }

  return (
    <section className="grid w-lg max-w-full gap-4 p-6">
      <OrderSteps current="Checkout" />
      <h1 className="text-2xl font-bold">Review your order</h1>
      {step !== "paid" && (
        <button type="button" onClick={() => goToStep("/order/bag", router, isDialog)} className="justify-self-start">
          Back to the bag
        </button>
      )}
      {step === "paid" && <p role="status">Order placed. Opening the next step…</p>}
      {step !== "paid" && bag === undefined && <p>Opening your order…</p>}
      {step !== "paid" && bag !== undefined && lines.length === 0 && <p>Nothing is ticked in your bag.</p>}
      {step !== "paid" && lines.length > 0 && (
        <>
          <ItemTable lines={lines} />
          {failed ? (
            <p role="alert">
              Couldn&apos;t work out the prices.{" "}
              <button type="button" onClick={retry}>
                Try again
              </button>
            </p>
          ) : (
            <OrderTotal sen={isPriced ? total : undefined} />
          )}
          {step === "review" ? (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                setStep("payment");
              }}
              className="grid gap-2"
            >
              <label className="grid gap-1">
                Email (required)
                <input
                  type="email"
                  name="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="min-w-0 border px-2 py-1"
                />
              </label>
              <p>Please provide your email for account &amp; receipt.</p>
              <p>Demo: your email stays on this page. No account is made and no receipt is sent.</p>
              <button type="submit" disabled={!isPriced} className="border px-3 py-1 disabled:opacity-50">
                Proceed to pay
              </button>
            </form>
          ) : (
            <DemoPayment totalSen={total} onPay={pay} onBack={() => setStep("review")} />
          )}
        </>
      )}
    </section>
  );
}
