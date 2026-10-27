import { useQuery } from "@tanstack/react-query";
import { getOrderSummary } from "@/services/order-summary.service";
import type { OrderSummaryQuery } from "@ordexe/shared/types/order";

export const orderSummaryKeys = {
  all: (storeId: string) => ["order-summary", storeId] as const,
  query: (storeId: string, query: OrderSummaryQuery) => ["order-summary", storeId, query] as const,
};

export function useOrderSummary(storeId: string, query: OrderSummaryQuery) {
  return useQuery({
    queryKey: orderSummaryKeys.query(storeId, query),
    queryFn: () => getOrderSummary(storeId, query),
    enabled: Boolean(storeId),
  });
}
