"use client";

import {
  useQuery,
  useMutation,
  useQueryClient,
  type UseMutationOptions,
} from "@tanstack/react-query";
import {
  getMerchant,
  updateMerchant as updateMerchantService,
} from "@/services/merchant.service";
import type { Merchant, UpdateMerchantPayload } from "@/types/user";
import type { ApiError } from "@/lib/https";

export const merchantQueryKey = ["merchant", "me"] as const;

/**
 * Fetch the authenticated merchant's full profile.
 */
export function useMerchant() {
  const { data: merchant, isLoading, isError, error } = useQuery({
    queryKey: merchantQueryKey,
    queryFn: getMerchant,
    retry: 1,
    staleTime: 5 * 60 * 1000,
  });

  return {
    merchant: merchant ?? null,
    isLoading,
    isError,
    error,
  };
}

/**
 * Hook to update the authenticated merchant's profile.
 */
export function useUpdateMerchant(
  options?: UseMutationOptions<Merchant, ApiError, UpdateMerchantPayload>
) {
  const queryClient = useQueryClient();

  return useMutation<Merchant, ApiError, UpdateMerchantPayload>({
    mutationFn: (payload) => updateMerchantService(payload),
    ...options,
    onSuccess: (...args) => {
      queryClient.invalidateQueries({ queryKey: merchantQueryKey });
      // Also invalidate auth cache so nav-user reflects changes
      queryClient.invalidateQueries({ queryKey: ["auth", "me"] });
      options?.onSuccess?.(...args);
    },
  });
}
