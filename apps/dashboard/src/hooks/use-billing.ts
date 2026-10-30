import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  getStoreBilling,
  getStoreEntitlements,
  subscribeToPlan,
  type SubscribePayload,
} from "@/services/billing.service";
import type { SubscriptionFeatureKey } from "@/types/subscription";

export const billingKeys = {
  overview: (storeId: string) =>
    ["billing", "store", storeId, "overview"] as const,
  entitlements: (storeId: string) =>
    ["billing", "store", storeId, "entitlements"] as const,
};

export function useStoreBilling(storeId: string | undefined) {
  return useQuery({
    queryKey: billingKeys.overview(storeId ?? ""),
    queryFn: () => getStoreBilling(storeId as string),
    enabled: Boolean(storeId),
    staleTime: 60 * 1000,
    retry: 1,
  });
}

/** Subscribes the store to a plan; the response is the new billing overview. */
export function useSubscribeToPlan(storeId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: SubscribePayload) =>
      subscribeToPlan(storeId, payload),
    onSuccess: (billing) => {
      queryClient.setQueryData(billingKeys.overview(storeId), billing);
      // Locked features and limits across the dashboard follow the new plan.
      queryClient.invalidateQueries({
        queryKey: billingKeys.entitlements(storeId),
      });
    },
  });
}

/** Plan features of a store; readable by every member, unlike billing. */
export function useStoreEntitlements(storeId: string | undefined) {
  return useQuery({
    queryKey: billingKeys.entitlements(storeId ?? ""),
    queryFn: () => getStoreEntitlements(storeId as string),
    enabled: Boolean(storeId),
    staleTime: 5 * 60 * 1000,
  });
}

/**
 * Whether the store's plan includes a toggle feature. `undefined` while
 * loading, so callers can avoid flashing a locked state.
 */
export function useFeatureEnabled(
  storeId: string | undefined,
  feature: SubscriptionFeatureKey,
): boolean | undefined {
  const { data } = useStoreEntitlements(storeId);
  if (!data) return undefined;
  const config = data.features[feature];
  return Boolean(config && "enabled" in config && config.enabled);
}
