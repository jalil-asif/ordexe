import { api } from "@ordexe/shared/lib/https";
import type { OrderSummaryQuery, OrderSummaryResponse } from "@ordexe/shared/types/order";

export const getOrderSummary = async (storeId: string, query: OrderSummaryQuery) => {
  const params = new URLSearchParams();
  if (query.dateFrom) params.set("dateFrom", query.dateFrom);
  if (query.dateTo) params.set("dateTo", query.dateTo);
  if (query.statuses?.length) params.set("statuses", query.statuses.join(","));
  if (query.paymentStatuses?.length) params.set("paymentStatuses", query.paymentStatuses.join(","));
  
  return api.get<OrderSummaryResponse>(`/stores/${storeId}/orders/summary?${params.toString()}`);
};
