"use client";

import {
  useQuery,
  useMutation,
  useQueryClient,
  type UseMutationOptions,
} from "@tanstack/react-query";
import {
  getCategories,
  createCategory as createCategoryService,
  updateCategory as updateCategoryService,
  deleteCategory as deleteCategoryService,
} from "@/services/category.service";
import type { ProductCategory } from "@/types/product";
import type { ApiError } from "@/lib/https";

export const categoriesQueryKey = (storeId: string) =>
  ["stores", storeId, "categories"] as const;

export function useCategories(storeId: string) {
  const { data: categories, isLoading, isError, error } = useQuery({
    queryKey: categoriesQueryKey(storeId),
    queryFn: () => getCategories(storeId),
    enabled: Boolean(storeId),
    staleTime: 5 * 60 * 1000,
  });

  return {
    categories: categories ?? [],
    isLoading,
    isError,
    error,
  };
}

export function useCreateCategory(
  options?: UseMutationOptions<
    ProductCategory,
    ApiError,
    {
      storeId: string;
      payload: {
        name: string;
        description?: string;
        image?: string;
        sortOrder?: number;
        isActive?: boolean;
      };
    }
  >
) {
  const queryClient = useQueryClient();

  return useMutation<
    ProductCategory,
    ApiError,
    {
      storeId: string;
      payload: {
        name: string;
        description?: string;
        image?: string;
        sortOrder?: number;
        isActive?: boolean;
      };
    }
  >({
    mutationFn: ({ storeId, payload }) =>
      createCategoryService(storeId, payload),
    ...options,
    onSuccess: (...args) => {
      const [, variables] = args;
      queryClient.invalidateQueries({
        queryKey: categoriesQueryKey(variables.storeId),
      });
      options?.onSuccess?.(...args);
    },
  });
}

export function useUpdateCategory(
  options?: UseMutationOptions<
    ProductCategory,
    ApiError,
    { storeId: string; categoryId: string; payload: Partial<ProductCategory> }
  >
) {
  const queryClient = useQueryClient();

  return useMutation<
    ProductCategory,
    ApiError,
    { storeId: string; categoryId: string; payload: Partial<ProductCategory> }
  >({
    mutationFn: ({ storeId, categoryId, payload }) =>
      updateCategoryService(storeId, categoryId, payload),
    ...options,
    onSuccess: (...args) => {
      const [, variables] = args;
      queryClient.invalidateQueries({
        queryKey: categoriesQueryKey(variables.storeId),
      });
      options?.onSuccess?.(...args);
    },
  });
}

export function useDeleteCategory(
  options?: UseMutationOptions<
    void,
    ApiError,
    { storeId: string; categoryId: string }
  >
) {
  const queryClient = useQueryClient();

  return useMutation<
    void,
    ApiError,
    { storeId: string; categoryId: string }
  >({
    mutationFn: ({ storeId, categoryId }) =>
      deleteCategoryService(storeId, categoryId),
    ...options,
    onSuccess: (...args) => {
      const [, variables] = args;
      queryClient.invalidateQueries({
        queryKey: categoriesQueryKey(variables.storeId),
      });
      options?.onSuccess?.(...args);
    },
  });
}

