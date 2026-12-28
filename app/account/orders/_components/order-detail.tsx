import { STATUSES } from "@/lib/orders/statuses";
import type { Order } from "@/lib/orders/types";
import { formatSen } from "@/lib/pricing/money";
import { formatDate } from "./format-date";

/** What was ordered, and when the status changed. */
export default function OrderDetail({ order }: { order: Order }) {
  return (
    <div className="grid gap-4 py-4">
      <ul className="grid gap-2">
        {order.items.map((item, i) => (
          <li key={i}>
            {item.name} × {item.quote.selection.quantity}, {formatSen(item.quote.totalSen)}
            <br />
            {item.name !== item.product && `${item.product}. `}
            {item.options.map(({ label, choice }) => `${label}: ${choice}`).join(", ")}
          </li>
        ))}
      </ul>
      <ol>
        {order.history.map(({ status, at }) => (
          <li key={at}>
            {formatDate(at)}: {STATUSES.find((s) => s.id === status)?.label}
          </li>
        ))}
      </ol>
    </div>
  );
}
