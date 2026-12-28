"use client";

import { useRouter } from "next/navigation";
import ItemTable from "@/components/item-table";
import OrderSteps from "@/components/order-steps";
import OrderTotal from "@/components/order-total";
import { changeLine, tickAll } from "@/lib/bag/bag";
import { bagStore } from "@/lib/bag/store";
import { useItems } from "@/lib/bag/use-items";
import { goToStep } from "@/lib/orders/go-to-step";
import BagActions from "./bag-actions";
import TickAll from "./tick-all";

/** PLACEHOLDER, unstyled: the design is DIGI-55. Every customised product, and which ones to check out now. */
export default function Bag({ isDialog }: { isDialog?: boolean }) {
  const router = useRouter();
  const bag = bagStore.useValue();
  const { itemOf, failed, retry } = useItems(bag ?? []);

  const lines = (bag ?? []).map((line) => ({ ...line, result: itemOf(line) }));
  // A line that can't be ordered any more doesn't count, ticked or not.
  const canTick = lines.filter((line) => line.result?.ok !== false);
  const ticked = canTick.filter((line) => line.ticked);
  const isPriced = ticked.every((line) => line.result);
  const total = ticked.reduce((sum, { result }) => sum + (result?.ok ? result.item.quote.totalSen : 0), 0);

  return (
    <section className="grid w-lg max-w-full gap-4 p-6">
      <OrderSteps current="Bag" />
      <h1 className="text-2xl font-bold">Finalize your bag</h1>
      {bag === undefined && <p>Opening your bag…</p>}
      {bag?.length === 0 && <p>Your bag is empty.</p>}
      {!isDialog && (
        // Loads the page: a soft navigation from here would keep the bag above it.
        <button type="button" onClick={() => window.location.assign("/")} className="justify-self-start">
          Back to the products
        </button>
      )}
      {lines.length > 0 && (
        <>
          <ItemTable
            lines={lines}
            tickAll={
              <TickAll
                ticked={ticked.length}
                of={canTick.length}
                onChange={(value) => bagStore.set(tickAll(bagStore.get(), value))}
              />
            }
            tick={(line) => (
              <input
                type="checkbox"
                aria-label={`Check out ${line.name}`}
                disabled={line.result?.ok === false}
                checked={ticked.includes(line)}
                onChange={(e) => bagStore.set(changeLine(bagStore.get(), line.id, { ticked: e.target.checked }))}
              />
            )}
            actions={(line) => <BagActions line={line} />}
          />
          <div className="sticky bottom-0 grid gap-2 bg-surface-100 py-2">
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
            <button
              type="button"
              disabled={ticked.length === 0 || !isPriced}
              onClick={() => goToStep("/order/checkout", router, isDialog)}
              className="border px-3 py-1 disabled:opacity-50"
            >
              Proceed to checkout
            </button>
          </div>
        </>
      )}
    </section>
  );
}
