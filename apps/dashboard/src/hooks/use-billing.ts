import {
  useMutation,
  useQuery,
  useQueryClient,
  type UseMutationOptions,
} from "@tanstack/react-query";
import {
  cancelPaymentRequest,
  createPaymentRequest,
  getPaymentChannels,
  getStoreBilling,
  getStoreEntitlements,
  getStorePaymentRequests,
  getSubscriptionPlans,
} from "@/services/billing.service";
import { SUBSCRIPTION_PLANS } from "@/data/subscription-plans";
import { mergePlanCatalog } from "@/lib/subscription";
import type { ApiError } from "@ordexe/shared/lib/https";
import type { SubscriptionFeatureKey } from "@/types/subscription";
import type {
  CreatePaymentRequestPayload,
  PaymentRequest,
  PaymentRequestsQuery,
} from "@/types/billing";

const HOUR = 60 * 60 * 1000;

export const billingKeys = {
  plans: ["billing", "plans"] as const,
  channels: ["billing", "payment-channels"] as const,
  store: (storeId: string) => ["billing", "store", storeId] as const,
  overview: (storeId: string) =>
    ["billing", "store", storeId, "overview"] as const,
  entitlements: (storeId: string) =>
    ["billing", "store", storeId, "entitlements"] as const,
  requests: (storeId: string, query: PaymentRequestsQuery = {}) =>
    ["billing", "store", storeId, "requests", query] as const,
};

/**
 * Plan catalog merged with live API prices (which carry the ids needed to
 * purchase). Renders instantly from the static catalog while loading.
 */
export function useSubscriptionPlans() {
  const query = useQuery({
    queryKey: billingKeys.plans,
    queryFn: getSubscriptionPlans,
    select: mergePlanCatalog,
    staleTime: HOUR,
  });
  return {
    plans: query.data ?? SUBSCRIPTION_PLANS,
    /** True once prices with ids are available. */
    isReady: query.isSuccess,
    isError: query.isError,
    refetch: query.refetch,
  };
}

export function usePaymentChannels() {
  return useQuery({
    queryKey: billingKeys.channels,
    queryFn: getPaymentChannels,
    staleTime: HOUR,
  });
}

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

export function useStorePaymentRequests(
  storeId: string,
  query: PaymentRequestsQuery = {},
) {
  return useQuery({
    queryKey: billingKeys.requests(storeId, query),
    queryFn: () => getStorePaymentRequests(storeId, query),
    enabled: Boolean(storeId),
  });
}

export function useCreatePaymentRequest(
  storeId: string,
  options?: UseMutationOptions<
    PaymentRequest,
    ApiError,
    CreatePaymentRequestPayload
  >,
) {
  const queryClient = useQueryClient();
  return useMutation<PaymentRequest, ApiError, CreatePaymentRequestPayload>({
    ...options,
    mutationFn: (payload) => createPaymentRequest(storeId, payload),
    onSuccess: (...args) => {
      queryClient.invalidateQueries({ queryKey: billingKeys.store(storeId) });
      options?.onSuccess?.(...args);
    },
  });
}

export function useCancelPaymentRequest(storeId: string) {
  const queryClient = useQueryClient();
  return useMutation<PaymentRequest, ApiError, string>({
    mutationFn: (requestId) => cancelPaymentRequest(storeId, requestId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: billingKeys.store(storeId) });
    },
  });
}
