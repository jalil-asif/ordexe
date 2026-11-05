import { api } from "@ordexe/shared/lib/https";
import type { OrderSummaryQuery, OrderSummaryResponse } from "@ordexe/shared/types/order";

export const getOrderSummary = async (storePublicId: string, query: OrderSummaryQuery) => {
  const params = new URLSearchParams();
  if (query.dateFrom) params.set("dateFrom", query.dateFrom);
  if (query.dateTo) params.set("dateTo", query.dateTo);
  if (query.statuses?.length) params.set("statuses", query.statuses.join(","));
  
  return api.get<OrderSummaryResponse>(`/stores/${storePublicId}/orders/summary?${params.toString()}`);
};
