import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { getPlatformStores, grantStorePlan } from "@/services/platform-store.service";
import { billingKeys } from "@/hooks/use-billing";
import type { ApiError } from "@ordexe/shared/lib/https";
import type { GrantPlanPayload, PlatformStoresQuery } from "@/types/billing";

export const platformStoreKeys = {
  all: ["platform", "stores"] as const,
  list: (query: PlatformStoresQuery) => ["platform", "stores", "list", query] as const,
};

export function usePlatformStores(query: PlatformStoresQuery) {
  return useQuery({
    queryKey: platformStoreKeys.list(query),
    queryFn: () => getPlatformStores(query),
    placeholderData: keepPreviousData,
  });
}

export function useGrantStorePlan() {
  const queryClient = useQueryClient();
  return useMutation<
    Awaited<ReturnType<typeof grantStorePlan>>,
    ApiError,
    { storeId: string; payload: GrantPlanPayload }
  >({
    mutationFn: ({ storeId, payload }) => grantStorePlan(storeId, payload),
    onSuccess: (_data, { storeId }) => {
      queryClient.invalidateQueries({ queryKey: platformStoreKeys.all });
      queryClient.invalidateQueries({ queryKey: billingKeys.store(storeId) });
    },
  });
}
