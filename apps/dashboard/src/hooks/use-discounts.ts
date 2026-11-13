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
import type {
  Discount,
  CreateDiscountPayload,
  DiscountsQuery,
  UpdateDiscountPayload,
} from "@/types/discount";
import type { ApiError } from "@ordexe/shared/lib/https";

export const discountsQueryKey = (storePublicId: string) =>
  ["stores", storePublicId, "discounts"] as const;

export function useDiscounts(storePublicId: string, query: DiscountsQuery) {
  const { data, isLoading, isError, error } = useQuery({
    queryKey: [...discountsQueryKey(storePublicId), query],
    queryFn: () => getDiscounts(storePublicId, query),
    enabled: Boolean(storePublicId),
    placeholderData: (previousData) => previousData,
    staleTime: 5 * 60 * 1000,
  });

  return {
    discounts: data?.data ?? [],
    totalItems: data?.meta.totalItems ?? 0,
    isLoading,
    isError,
    error,
  };
}

export function useCreateDiscount(
  options?: UseMutationOptions<
    Discount,
    ApiError,
    { storePublicId: string; payload: CreateDiscountPayload }
  >
) {
  const queryClient = useQueryClient();

  return useMutation<
    Discount,
    ApiError,
    { storePublicId: string; payload: CreateDiscountPayload }
  >({
    mutationFn: ({ storePublicId, payload }) =>
      createDiscountService(storePublicId, payload),
    ...options,
    onSuccess: (...args) => {
      const [, variables] = args;
      queryClient.invalidateQueries({
        queryKey: discountsQueryKey(variables.storePublicId),
      });
      options?.onSuccess?.(...args);
    },
  });
}

export function useUpdateDiscount(
  options?: UseMutationOptions<
    Discount,
    ApiError,
    { storePublicId: string; discountPublicId: string; payload: UpdateDiscountPayload }
  >
) {
  const queryClient = useQueryClient();

  return useMutation<
    Discount,
    ApiError,
    { storePublicId: string; discountPublicId: string; payload: UpdateDiscountPayload }
  >({
    mutationFn: ({ storePublicId, discountPublicId, payload }) =>
      updateDiscountService(storePublicId, discountPublicId, payload),
    ...options,
    onSuccess: (...args) => {
      const [, variables] = args;
      queryClient.invalidateQueries({
        queryKey: discountsQueryKey(variables.storePublicId),
      });
      options?.onSuccess?.(...args);
    },
  });
}

export function useDeleteDiscount(
  options?: UseMutationOptions<
    void,
    ApiError,
    { storePublicId: string; discountPublicId: string }
  >
) {
  const queryClient = useQueryClient();

  return useMutation<
    void,
    ApiError,
    { storePublicId: string; discountPublicId: string }
  >({
    mutationFn: ({ storePublicId, discountPublicId }) =>
      deleteDiscountService(storePublicId, discountPublicId),
    ...options,
    onSuccess: (...args) => {
      const [, variables] = args;
      queryClient.invalidateQueries({
        queryKey: discountsQueryKey(variables.storePublicId),
      });
      options?.onSuccess?.(...args);
    },
  });
}

export function useGenerateDiscountCode(
  options?: UseMutationOptions<{ code: string }, ApiError, { storePublicId: string }>
) {
  return useMutation<{ code: string }, ApiError, { storePublicId: string }>({
    mutationFn: ({ storePublicId }) => generateDiscountCodeService(storePublicId),
    ...options,
  });
}
