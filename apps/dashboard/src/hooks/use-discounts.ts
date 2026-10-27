"use client";

import {
  useQuery,
  useMutation,
  useQueryClient,
  type UseMutationOptions,
} from "@tanstack/react-query";
import {
  getDiscounts,
  createDiscount as createDiscountService,
  updateDiscount as updateDiscountService,
  deleteDiscount as deleteDiscountService,
  generateDiscountCode as generateDiscountCodeService,
} from "@/services/discount.service";
import type { Discount, CreateDiscountPayload, UpdateDiscountPayload } from "@/types/discount";
import type { ApiError } from "@ordexe/shared/lib/https";

export const discountsQueryKey = (storeId: string) =>
  ["stores", storeId, "discounts"] as const;

export function useDiscounts(storeId: string) {
  const { data: discounts, isLoading, isError, error } = useQuery({
    queryKey: discountsQueryKey(storeId),
    queryFn: () => getDiscounts(storeId),
    enabled: Boolean(storeId),
    staleTime: 5 * 60 * 1000,
  });

  return {
    discounts: discounts ?? [],
    isLoading,
    isError,
    error,
  };
}

export function useCreateDiscount(
  options?: UseMutationOptions<
    Discount,
    ApiError,
    { storeId: string; payload: CreateDiscountPayload }
  >
) {
  const queryClient = useQueryClient();

  return useMutation<
    Discount,
    ApiError,
    { storeId: string; payload: CreateDiscountPayload }
  >({
    mutationFn: ({ storeId, payload }) =>
      createDiscountService(storeId, payload),
    ...options,
    onSuccess: (...args) => {
      const [, variables] = args;
      queryClient.invalidateQueries({
        queryKey: discountsQueryKey(variables.storeId),
      });
      options?.onSuccess?.(...args);
    },
  });
}

export function useUpdateDiscount(
  options?: UseMutationOptions<
    Discount,
    ApiError,
    { storeId: string; discountId: string; payload: UpdateDiscountPayload }
  >
) {
  const queryClient = useQueryClient();

  return useMutation<
    Discount,
    ApiError,
    { storeId: string; discountId: string; payload: UpdateDiscountPayload }
  >({
    mutationFn: ({ storeId, discountId, payload }) =>
      updateDiscountService(storeId, discountId, payload),
    ...options,
    onSuccess: (...args) => {
      const [, variables] = args;
      queryClient.invalidateQueries({
        queryKey: discountsQueryKey(variables.storeId),
      });
      options?.onSuccess?.(...args);
    },
  });
}

export function useDeleteDiscount(
  options?: UseMutationOptions<
    void,
    ApiError,
    { storeId: string; discountId: string }
  >
) {
  const queryClient = useQueryClient();

  return useMutation<
    void,
    ApiError,
    { storeId: string; discountId: string }
  >({
    mutationFn: ({ storeId, discountId }) =>
      deleteDiscountService(storeId, discountId),
    ...options,
    onSuccess: (...args) => {
      const [, variables] = args;
      queryClient.invalidateQueries({
        queryKey: discountsQueryKey(variables.storeId),
      });
      options?.onSuccess?.(...args);
    },
  });
}

export function useGenerateDiscountCode(
  options?: UseMutationOptions<{ code: string }, ApiError, { storeId: string }>
) {
  return useMutation<{ code: string }, ApiError, { storeId: string }>({
    mutationFn: ({ storeId }) => generateDiscountCodeService(storeId),
    ...options,
  });
}
