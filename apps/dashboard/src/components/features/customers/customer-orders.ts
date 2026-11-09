import type { Order } from "@ordexe/shared/types/order";
import moment from "moment";

/** A customer's orders, newest first (the API returns them unsorted). */
export function sortOrdersNewestFirst(orders: Order[] | undefined): Order[] {
  return [...(orders ?? [])].sort(
    (a, b) => moment(b.createdAt).diff(a.createdAt),
  );
}

/** The address from the customer's most recent order that had one. */
export function lastDeliveryAddress(orders: Order[] | undefined): string | null {
  return (
    sortOrdersNewestFirst(orders).find((order) => order.customerAddress)
      ?.customerAddress ?? null
  );
}
