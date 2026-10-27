import { api } from "@ordexe/shared/lib/https";
import type { ApiSubscriptionPlan } from "@/types/subscription";
import type {
  CreatePaymentRequestPayload,
  Paginated,
  PaymentChannel,
  PaymentRequest,
  PaymentRequestsQuery,
  StoreBilling,
  StoreEntitlements,
} from "@/types/billing";

export const getSubscriptionPlans = async () =>
  (await api.get<{ data: ApiSubscriptionPlan[] }>("/billing/plans")).data;

export const getPaymentChannels = async () =>
  (await api.get<{ data: PaymentChannel[] }>("/billing/payment-channels")).data;

export const getStoreBilling = (storeId: string) =>
  api.get<StoreBilling>(`/stores/${storeId}/billing/subscription`);

export const getStoreEntitlements = (storeId: string) =>
  api.get<StoreEntitlements>(`/stores/${storeId}/billing/entitlements`);

export const getStorePaymentRequests = (
  storeId: string,
  query: PaymentRequestsQuery = {},
) => {
  const params = new URLSearchParams();
  if (query.status) params.set("status", query.status);
  if (query.page) params.set("page", String(query.page));
  if (query.limit) params.set("limit", String(query.limit));
  const qs = params.toString();
  return api.get<Paginated<PaymentRequest>>(
    `/stores/${storeId}/billing/payment-requests${qs ? `?${qs}` : ""}`,
  );
};

export const createPaymentRequest = (
  storeId: string,
  payload: CreatePaymentRequestPayload,
) =>
  api.post<PaymentRequest>(
    `/stores/${storeId}/billing/payment-requests`,
    payload,
  );

export const cancelPaymentRequest = (storeId: string, requestId: string) =>
  api.post<PaymentRequest>(
    `/stores/${storeId}/billing/payment-requests/${requestId}/cancel`,
  );
