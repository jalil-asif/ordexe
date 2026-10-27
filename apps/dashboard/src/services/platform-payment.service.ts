import { api } from "@ordexe/shared/lib/https";
import type {
  Paginated,
  PaymentRequestsQuery,
  PlatformPaymentRequest,
} from "@/types/billing";

export const getPlatformPaymentRequests = (query: PaymentRequestsQuery = {}) => {
  const params = new URLSearchParams();
  if (query.status) params.set("status", query.status);
  if (query.search) params.set("search", query.search);
  if (query.page) params.set("page", String(query.page));
  if (query.limit) params.set("limit", String(query.limit));
  const qs = params.toString();
  return api.get<Paginated<PlatformPaymentRequest>>(
    `/platform/payment-requests${qs ? `?${qs}` : ""}`,
  );
};

export const approvePaymentRequest = (requestId: string, note?: string) =>
  api.post<{ request: PlatformPaymentRequest }>(
    `/platform/payment-requests/${requestId}/approve`,
    { note: note || undefined },
  );

export const rejectPaymentRequest = (requestId: string, reason: string) =>
  api.post<PlatformPaymentRequest>(
    `/platform/payment-requests/${requestId}/reject`,
    { reason },
  );
