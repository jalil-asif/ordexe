import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { getDashboard } from "@/services/dashboard.service";
import { ordersKeys } from "@/hooks/use-orders";
import type { DashboardRange } from "@/types/dashboard";

export function useDashboard(storePublicId: string, days: DashboardRange) {
  return useQuery({
    // Under the store's order keys, so any order change refreshes it.
    queryKey: [...ordersKeys.all(storePublicId), "dashboard", days] as const,
    queryFn: () => getDashboard(storePublicId, days),
    enabled: Boolean(storePublicId),
    // Switching the range keeps the old figures on screen until the new arrive.
    placeholderData: keepPreviousData,
    refetchOnWindowFocus: true,
  });
}
