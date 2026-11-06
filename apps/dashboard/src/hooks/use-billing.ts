import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  getStoreBilling,
  getStoreEntitlements,
  subscribeToPlan,
  type SubscribePayload,
} from "@/services/billing.service";
import type { SubscriptionFeatureKey } from "@/types/subscription";

export const billingKeys = {
  overview: (storePublicId: string) =>
    ["billing", "store", storePublicId, "overview"] as const,
  entitlements: (storePublicId: string) =>
    ["billing", "store", storePublicId, "entitlements"] as const,
};

export function useStoreBilling(storePublicId: string | undefined) {
  return useQuery({
    queryKey: billingKeys.overview(storePublicId ?? ""),
    queryFn: () => getStoreBilling(storePublicId as string),
    enabled: Boolean(storePublicId),
    staleTime: 60 * 1000,
    retry: 1,
  });
}

/** Subscribes the store to a plan; the response is the new billing overview. */
export function useSubscribeToPlan(storePublicId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: SubscribePayload) =>
      subscribeToPlan(storePublicId, payload),
    onSuccess: (billing) => {
      queryClient.setQueryData(billingKeys.overview(storePublicId), billing);
      // Locked features and limits across the dashboard follow the new plan.
      queryClient.invalidateQueries({
        queryKey: billingKeys.entitlements(storePublicId),
      });
    },
  });
}

/** Plan features of a store; readable by every member, unlike billing. */
export function useStoreEntitlements(storePublicId: string | undefined) {
  return useQuery({
    queryKey: billingKeys.entitlements(storePublicId ?? ""),
    queryFn: () => getStoreEntitlements(storePublicId as string),
    enabled: Boolean(storePublicId),
    staleTime: 5 * 60 * 1000,
  });
}

/**
 * Whether the store's plan includes a toggle feature. `undefined` while
 * loading, so callers can avoid flashing a locked state.
 */
export function useFeatureEnabled(
  storePublicId: string | undefined,
  feature: SubscriptionFeatureKey,
): boolean | undefined {
  const { data } = useStoreEntitlements(storePublicId);
  if (!data) return undefined;
  const config = data.features[feature];
  return Boolean(config && "enabled" in config && config.enabled);
}
