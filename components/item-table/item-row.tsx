import { useId } from "react";
import type { ItemResult } from "@/lib/orders/item-for";
import { formatSen } from "@/lib/pricing/money";

/** One product: its name, quantity and total, and under it a line that opens to show everything that was picked. */
export default function ItemRow({
  name,
  result,
  isOpen,
  onToggle,
  tick,
  actions,
}: {
  name: string;
  /** Undefined while the price is on its way. */
  result?: ItemResult;
  isOpen: boolean;
  onToggle: () => void;
  tick?: React.ReactNode;
  actions?: React.ReactNode;
}) {
  const detailId = useId();
  const item = result?.ok ? result.item : undefined;

  return (
    <>
      <tr className="border-t border-surface-250">
        <th scope="row" className="[overflow-wrap:anywhere]">
          {name || item?.product}
        </th>
        <td>{item?.quote.selection.quantity}</td>
        <td className="whitespace-nowrap">{item ? formatSen(item.quote.totalSen) : result ? "No price" : "…"}</td>
        {tick && <td>{tick}</td>}
      </tr>
      <tr>
        <td colSpan={tick ? 4 : 3}>
          <button
            type="button"
            aria-expanded={isOpen}
            aria-controls={detailId}
            onClick={onToggle}
            className="text-left"
          >
            {isOpen ? "⌄" : "›"}{" "}
            {isOpen || !item ? "Details" : [item.product, ...item.options.map((o) => o.choice)].join(" | ")}
          </button>
          {result && !result.ok && <p role="alert">This can&apos;t be ordered any more. Edit or remove it.</p>}
          <div id={detailId} hidden={!isOpen} className="grid gap-2 py-2">
            {item && (
              <ul>
                <li>{item.product}</li>
                {item.options.map(({ label, choice }) => (
                  <li key={label}>
                    {label}: {choice}
                  </li>
                ))}
                <li>{item.quote.selection.quantity} pcs</li>
              </ul>
            )}
            {actions}
          </div>
        </td>
      </tr>
    </>
  );
}
