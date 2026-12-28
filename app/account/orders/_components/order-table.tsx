import { currentStatus, orderTotalSen } from "@/lib/orders/order";
import { STATUSES } from "@/lib/orders/statuses";
import type { Order } from "@/lib/orders/types";
import { formatSen } from "@/lib/pricing/money";
import { formatDate } from "./format-date";
import OrderDetail from "./order-detail";
import OrderRow from "./order-row";

/** One row per order; each opens to show its details. */
export default function OrderTable({ orders }: { orders: Order[] }) {
  if (orders.length === 0) return <p>No orders yet.</p>;

  return (
    <table className="text-left">
      <thead>
        <tr>
          <th scope="col">Order</th>
          <th scope="col">Placed</th>
          <th scope="col">Status</th>
          <th scope="col">Total</th>
          <th scope="col">Details</th>
        </tr>
      </thead>
      <tbody>
        {orders.map((order) => (
          <OrderRow key={order.id} id={order.id} detail={<OrderDetail order={order} />}>
            <th scope="row">{order.id}</th>
            <td>{formatDate(order.history[0].at)}</td>
            <td>{STATUSES.find((s) => s.id === currentStatus(order))?.label}</td>
            <td>{formatSen(orderTotalSen(order))}</td>
          </OrderRow>
        ))}
      </tbody>
    </table>
  );
}
