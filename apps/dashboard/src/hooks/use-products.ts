"use client";

import {
  useQuery,
  useMutation,
  useQueryClient,
  type UseMutationOptions,
} from "@tanstack/react-query";
import {
  getProducts,
  getProductById,
  createProduct as createProductService,
  updateProduct as updateProductService,
  deleteProduct as deleteProductService,
} from "@/services/product.service";
import type { Product, ProductsQuery } from "@ordexe/shared/types/product";
import type { ApiError } from "@ordexe/shared/lib/https";
import { billingKeys } from "./use-billing";

export const productsQueryKey = (storePublicId: string, query?: ProductsQuery) =>
  query !== undefined
    ? (["stores", storePublicId, "products", query] as const)
    : (["stores", storePublicId, "products"] as const);
export const productQueryKey = (storePublicId: string, productPublicId: string) =>
  ["stores", storePublicId, "products", productPublicId] as const;

/**
 * Hook to fetch products for a specific store with backend pagination, search, and sorting.
 */
export function useProducts(storePublicId: string, query?: ProductsQuery) {
  const { data, isLoading, isError, error, isFetching } = useQuery({
    queryKey: productsQueryKey(storePublicId, query),
    queryFn: () => getProducts(storePublicId, query),
    enabled: Boolean(storePublicId),
    placeholderData: (previousData) => previousData,
    retry: 1,
    staleTime: 60 * 1000,
  });

  return {
    products: data?.data ?? [],
    totalItems: data?.meta.totalItems ?? 0,
    isLoading,
    isFetching,
    isError,
    error,
  };
}

/**
 * Hook to fetch a single product by storePublicId and productPublicId.
 */
export function useProduct(storePublicId: string, productPublicId: string) {
  const {
    data: product,
    isLoading,
    isError,
    error,
  } = useQuery({
    queryKey: productQueryKey(storePublicId, productPublicId),
    queryFn: () => getProductById(storePublicId, productPublicId),
    enabled: Boolean(storePublicId && productPublicId),
    staleTime: 5 * 60 * 1000,
  });

  return {
    product: product ?? null,
    isLoading,
    isError,
    error,
  };
}

/**
 * Hook to create a product.
 */
export function useCreateProduct(
  options?: UseMutationOptions<
    Product,
    ApiError,
    { storePublicId: string; payload: Partial<Product> }
  >,
) {
  const queryClient = useQueryClient();

  return useMutation<
    Product,
    ApiError,
    { storePublicId: string; payload: Partial<Product> }
  >({
    mutationFn: ({ storePublicId, payload }) =>
      createProductService(storePublicId, payload),
    ...options,
    onSuccess: (...args) => {
      const [, variables] = args;
      queryClient.invalidateQueries({
        queryKey: productsQueryKey(variables.storePublicId),
      });
      // The plan's photo count changed.
      queryClient.invalidateQueries({ queryKey: billingKeys.entitlements(variables.storePublicId) });
      options?.onSuccess?.(...args);
    },
  });
}

/**
 * Hook to update an existing product.
 */
export function useUpdateProduct(
  options?: UseMutationOptions<
    Product,
    ApiError,
    { storePublicId: string; productPublicId: string; payload: Partial<Product> }
  >,
) {
  const queryClient = useQueryClient();

  return useMutation<
    Product,
    ApiError,
    { storePublicId: string; productPublicId: string; payload: Partial<Product> }
  >({
    mutationFn: ({ storePublicId, productPublicId, payload }) =>
      updateProductService(storePublicId, productPublicId, payload),
    ...options,
    onSuccess: (...args) => {
      const [updatedProduct, variables] = args;
      if (updatedProduct) {
        queryClient.setQueriesData<{ data: Product[]; meta: unknown } | undefined>(
          { queryKey: productsQueryKey(variables.storePublicId) },
          (oldData) => {
            if (!oldData?.data) return oldData;
            return {
              ...oldData,
              data: oldData.data.map((p) =>
                p.publicId === variables.productPublicId ? { ...p, ...updatedProduct } : p
              ),
            };
          }
        );
      }
      queryClient.invalidateQueries({
        queryKey: productsQueryKey(variables.storePublicId),
      });
      if (variables.productPublicId) {
        queryClient.invalidateQueries({
          queryKey: productQueryKey(variables.storePublicId, variables.productPublicId),
        });
      }
      // The plan's photo count changed.
      queryClient.invalidateQueries({ queryKey: billingKeys.entitlements(variables.storePublicId) });
      options?.onSuccess?.(...args);
    },
  });
}

/**
 * Hook to delete a product.
 */
export function useDeleteProduct(
  options?: UseMutationOptions<
    void,
    ApiError,
    { storePublicId: string; productPublicId: string }
  >,
) {
  const queryClient = useQueryClient();

  return useMutation<void, ApiError, { storePublicId: string; productPublicId: string }>({
    mutationFn: ({ storePublicId, productPublicId }) =>
      deleteProductService(storePublicId, productPublicId),
    ...options,
    onSuccess: (...args) => {
      const [, variables] = args;
      // Not the deleted product itself: refetching it while its page is open answers 404.
      queryClient.invalidateQueries({
        queryKey: productsQueryKey(variables.storePublicId),
        predicate: (query) => query.queryKey[3] !== variables.productPublicId,
      });
      // The plan's photo count changed.
      queryClient.invalidateQueries({ queryKey: billingKeys.entitlements(variables.storePublicId) });
      options?.onSuccess?.(...args);
    },
  });
}
