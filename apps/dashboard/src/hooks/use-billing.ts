import { useQuery } from "@tanstack/react-query";
import {
  getStoreBilling,
  getStoreEntitlements,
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
