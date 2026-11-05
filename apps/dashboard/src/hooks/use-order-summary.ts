import { useQuery } from "@tanstack/react-query";
import { getOrderSummary } from "@/services/order-summary.service";
import type { OrderSummaryQuery } from "@ordexe/shared/types/order";

export const orderSummaryKeys = {
  all: (storePublicId: string) => ["order-summary", storePublicId] as const,
  query: (storePublicId: string, query: OrderSummaryQuery) => ["order-summary", storePublicId, query] as const,
};

export function useOrderSummary(storePublicId: string, query: OrderSummaryQuery) {
  return useQuery({
    queryKey: orderSummaryKeys.query(storePublicId, query),
    queryFn: () => getOrderSummary(storePublicId, query),
    enabled: Boolean(storePublicId),
  });
}
