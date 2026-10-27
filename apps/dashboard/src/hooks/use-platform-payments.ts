import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import {
  approvePaymentRequest,
  getPlatformPaymentRequests,
  rejectPaymentRequest,
} from "@/services/platform-payment.service";
import { useAuth } from "@/hooks/use-auth";
import { billingKeys } from "@/hooks/use-billing";
import type { ApiError } from "@ordexe/shared/lib/https";
import {
  PAYMENT_REQUEST_STATUS,
  type PaymentRequestsQuery,
  type PlatformPaymentRequest,
} from "@/types/billing";
import { PLATFORM_ROLE } from "@/types/user";

export const platformPaymentKeys = {
  all: ["platform", "payment-requests"] as const,
  list: (query: PaymentRequestsQuery) =>
    ["platform", "payment-requests", "list", query] as const,
  pendingCount: ["platform", "payment-requests", "pending-count"] as const,
};

export function useIsPlatformAdmin(): boolean {
  const { user } = useAuth();
  return user?.platformRole === PLATFORM_ROLE.ADMIN;
}

export function usePlatformPaymentRequests(query: PaymentRequestsQuery) {
  return useQuery({
    queryKey: platformPaymentKeys.list(query),
    queryFn: () => getPlatformPaymentRequests(query),
    placeholderData: keepPreviousData,
  });
}

/** Number of requests awaiting review, for nav badges. Admins only. */
export function usePendingPaymentRequestsCount() {
  const isAdmin = useIsPlatformAdmin();
  return useQuery({
    queryKey: platformPaymentKeys.pendingCount,
    queryFn: () =>
      getPlatformPaymentRequests({
        status: PAYMENT_REQUEST_STATUS.PENDING,
        limit: 1,
      }),
    select: (response) => response.total,
    enabled: isAdmin,
    refetchInterval: 60 * 1000,
  });
}

function useInvalidateAfterReview() {
  const queryClient = useQueryClient();
  return (request: PlatformPaymentRequest) => {
    queryClient.invalidateQueries({ queryKey: platformPaymentKeys.all });
    // The reviewer may also manage this store in the same session.
    queryClient.invalidateQueries({
      queryKey: billingKeys.store(request.store.id),
    });
  };
}

export function useApprovePaymentRequest() {
  const invalidate = useInvalidateAfterReview();
  return useMutation<
    unknown,
    ApiError,
    { request: PlatformPaymentRequest; note?: string }
  >({
    mutationFn: ({ request, note }) => approvePaymentRequest(request.id, note),
    onSuccess: (_data, { request }) => invalidate(request),
  });
}

export function useRejectPaymentRequest() {
  const invalidate = useInvalidateAfterReview();
  return useMutation<
    unknown,
    ApiError,
    { request: PlatformPaymentRequest; reason: string }
  >({
    mutationFn: ({ request, reason }) => rejectPaymentRequest(request.id, reason),
    onSuccess: (_data, { request }) => invalidate(request),
  });
}
