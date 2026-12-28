"use client";

import OrderSteps from "@/components/order-steps";
import { demoOrderStore } from "@/lib/orders/demo-order";

/**
 * PLACEHOLDER, unstyled: the design is DIGI-57, and nothing shows this step yet. One file per
 * item of the order that was just placed. The files go nowhere: there's no storage for them.
 */
export default function Upload() {
  const order = demoOrderStore.useValue();

  return (
    <section className="grid w-lg max-w-full gap-4 p-6">
      <OrderSteps current="Upload" />
      <h1 className="text-2xl font-bold">Upload your artwork</h1>
      {!order && <p>There&apos;s no order to upload artwork for.</p>}
      {order && (
        <>
          <p>Demo order {order.id} is placed.</p>
          <p>Demo: files you pick stay on your device. Nothing is uploaded.</p>
          <ul className="grid gap-4">
            {order.items.map((item, i) => (
              <li key={i}>
                <label className="grid gap-1">
                  <span className="[overflow-wrap:anywhere]">
                    {item.name} × {item.quote.selection.quantity}
                  </span>
                  <span>{item.options.map((option) => option.choice).join(" | ")}</span>
                  <input type="file" className="w-full min-w-0 border p-1" />
                </label>
              </li>
            ))}
          </ul>
        </>
      )}
      <button type="button" onClick={() => window.location.assign("/")} className="justify-self-start">
        Back to the products
      </button>
    </section>
  );
}
