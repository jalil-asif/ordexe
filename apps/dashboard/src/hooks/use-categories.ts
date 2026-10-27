"use client";

import {
  useQuery,
  useMutation,
  useQueryClient,
  type UseMutationOptions,
} from "@tanstack/react-query";
import {
  getCategories,
  getCategoryById,
  createCategory as createCategoryService,
  updateCategory as updateCategoryService,
  deleteCategory as deleteCategoryService,
  type CreateCategoryPayload,
  type UpdateCategoryPayload,
} from "@/services/category.service";
import type { ProductCategory } from "@ordexe/shared/types/product";
import type { ApiError } from "@ordexe/shared/lib/https";
import { storefrontSectionsQueryKey } from "@/lib/query-keys";

export const categoriesQueryKey = (storeId: string) =>
  ["stores", storeId, "categories"] as const;

export const categoryQueryKey = (storeId: string, categoryId: string) =>
  ["stores", storeId, "categories", categoryId] as const;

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

export function useCategory(storeId: string, categoryId: string) {
  const { data: category, isLoading, isError, error } = useQuery({
    queryKey: categoryQueryKey(storeId, categoryId),
    queryFn: () => getCategoryById(storeId, categoryId),
    enabled: Boolean(storeId && categoryId),
    staleTime: 5 * 60 * 1000,
  });

  return {
    category,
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
      payload: CreateCategoryPayload;
    }
  >
) {
  const queryClient = useQueryClient();

  return useMutation<
    ProductCategory,
    ApiError,
    {
      storeId: string;
      payload: CreateCategoryPayload;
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
      // The API also puts the new category on the storefront.
      queryClient.invalidateQueries({
        queryKey: storefrontSectionsQueryKey(variables.storeId),
      });
      options?.onSuccess?.(...args);
    },
  });
}

export function useUpdateCategory(
  options?: UseMutationOptions<
    ProductCategory,
    ApiError,
    { storeId: string; categoryId: string; payload: UpdateCategoryPayload }
  >
) {
  const queryClient = useQueryClient();

  return useMutation<
    ProductCategory,
    ApiError,
    { storeId: string; categoryId: string; payload: UpdateCategoryPayload }
  >({
    mutationFn: ({ storeId, categoryId, payload }) =>
      updateCategoryService(storeId, categoryId, payload),
    ...options,
    onSuccess: (...args) => {
      const [, variables] = args;
      queryClient.invalidateQueries({
        queryKey: categoriesQueryKey(variables.storeId),
      });
      queryClient.invalidateQueries({
        queryKey: categoryQueryKey(variables.storeId, variables.categoryId),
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
      queryClient.invalidateQueries({
        queryKey: categoryQueryKey(variables.storeId, variables.categoryId),
      });
      options?.onSuccess?.(...args);
    },
  });
}
