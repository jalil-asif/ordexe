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

export const categoriesQueryKey = (storePublicId: string) =>
  ["stores", storePublicId, "categories"] as const;

export const categoryQueryKey = (storePublicId: string, categoryPublicId: string) =>
  ["stores", storePublicId, "categories", categoryPublicId] as const;

export function useCategories(storePublicId: string) {
  const { data: categories, isLoading, isError, error } = useQuery({
    queryKey: categoriesQueryKey(storePublicId),
    queryFn: () => getCategories(storePublicId),
    enabled: Boolean(storePublicId),
    staleTime: 5 * 60 * 1000,
  });

  return {
    categories: categories ?? [],
    isLoading,
    isError,
    error,
  };
}

export function useCategory(storePublicId: string, categoryPublicId: string) {
  const { data: category, isLoading, isError, error } = useQuery({
    queryKey: categoryQueryKey(storePublicId, categoryPublicId),
    queryFn: () => getCategoryById(storePublicId, categoryPublicId),
    enabled: Boolean(storePublicId && categoryPublicId),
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
      storePublicId: string;
      payload: CreateCategoryPayload;
    }
  >
) {
  const queryClient = useQueryClient();

  return useMutation<
    ProductCategory,
    ApiError,
    {
      storePublicId: string;
      payload: CreateCategoryPayload;
    }
  >({
    mutationFn: ({ storePublicId, payload }) =>
      createCategoryService(storePublicId, payload),
    ...options,
    onSuccess: (...args) => {
      const [, variables] = args;
      queryClient.invalidateQueries({
        queryKey: categoriesQueryKey(variables.storePublicId),
      });
      // The API also puts the new category on the storefront.
      queryClient.invalidateQueries({
        queryKey: storefrontSectionsQueryKey(variables.storePublicId),
      });
      options?.onSuccess?.(...args);
    },
  });
}

export function useUpdateCategory(
  options?: UseMutationOptions<
    ProductCategory,
    ApiError,
    { storePublicId: string; categoryPublicId: string; payload: UpdateCategoryPayload }
  >
) {
  const queryClient = useQueryClient();

  return useMutation<
    ProductCategory,
    ApiError,
    { storePublicId: string; categoryPublicId: string; payload: UpdateCategoryPayload }
  >({
    mutationFn: ({ storePublicId, categoryPublicId, payload }) =>
      updateCategoryService(storePublicId, categoryPublicId, payload),
    ...options,
    onSuccess: (...args) => {
      const [, variables] = args;
      queryClient.invalidateQueries({
        queryKey: categoriesQueryKey(variables.storePublicId),
      });
      queryClient.invalidateQueries({
        queryKey: categoryQueryKey(variables.storePublicId, variables.categoryPublicId),
      });
      options?.onSuccess?.(...args);
    },
  });
}

export function useDeleteCategory(
  options?: UseMutationOptions<
    void,
    ApiError,
    { storePublicId: string; categoryPublicId: string }
  >
) {
  const queryClient = useQueryClient();

  return useMutation<
    void,
    ApiError,
    { storePublicId: string; categoryPublicId: string }
  >({
    mutationFn: ({ storePublicId, categoryPublicId }) =>
      deleteCategoryService(storePublicId, categoryPublicId),
    ...options,
    onSuccess: (...args) => {
      const [, variables] = args;
      queryClient.invalidateQueries({
        queryKey: categoriesQueryKey(variables.storePublicId),
      });
      queryClient.invalidateQueries({
        queryKey: categoryQueryKey(variables.storePublicId, variables.categoryPublicId),
      });
      options?.onSuccess?.(...args);
    },
  });
}
