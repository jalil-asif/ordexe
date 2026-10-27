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

export const productsQueryKey = (storeId: string, query?: ProductsQuery) =>
  query !== undefined
    ? (["stores", storeId, "products", query] as const)
    : (["stores", storeId, "products"] as const);
export const productQueryKey = (storeId: string, productId: string) =>
  ["stores", storeId, "products", productId] as const;

/**
 * Hook to fetch products for a specific store with backend pagination, search, and sorting.
 */
export function useProducts(storeId: string, query?: ProductsQuery) {
  const { data, isLoading, isError, error, isFetching } = useQuery({
    queryKey: productsQueryKey(storeId, query),
    queryFn: () => getProducts(storeId, query),
    enabled: Boolean(storeId),
    placeholderData: (previousData) => previousData,
    retry: 1,
    staleTime: 60 * 1000,
  });

  return {
    products: data?.data ?? [],
    meta: data?.meta ?? { total: 0, page: 1, limit: 50, totalPages: 1 },
    isLoading,
    isFetching,
    isError,
    error,
  };
}

/**
 * Hook to fetch a single product by storeId and productId.
 */
export function useProduct(storeId: string, productId: string) {
  const {
    data: product,
    isLoading,
    isError,
    error,
  } = useQuery({
    queryKey: productQueryKey(storeId, productId),
    queryFn: () => getProductById(storeId, productId),
    enabled: Boolean(storeId && productId),
    retry: 1,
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
    { storeId: string; payload: Partial<Product> }
  >,
) {
  const queryClient = useQueryClient();

  return useMutation<
    Product,
    ApiError,
    { storeId: string; payload: Partial<Product> }
  >({
    mutationFn: ({ storeId, payload }) =>
      createProductService(storeId, payload),
    ...options,
    onSuccess: (...args) => {
      const [, variables] = args;
      queryClient.invalidateQueries({
        queryKey: productsQueryKey(variables.storeId),
      });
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
    { storeId: string; productId: string; payload: Partial<Product> }
  >,
) {
  const queryClient = useQueryClient();

  return useMutation<
    Product,
    ApiError,
    { storeId: string; productId: string; payload: Partial<Product> }
  >({
    mutationFn: ({ storeId, productId, payload }) =>
      updateProductService(storeId, productId, payload),
    ...options,
    onSuccess: (...args) => {
      const [updatedProduct, variables] = args;
      if (updatedProduct) {
        queryClient.setQueriesData<{ data: Product[]; meta: unknown } | undefined>(
          { queryKey: productsQueryKey(variables.storeId) },
          (oldData) => {
            if (!oldData?.data) return oldData;
            return {
              ...oldData,
              data: oldData.data.map((p) =>
                p.id === variables.productId ? { ...p, ...updatedProduct } : p
              ),
            };
          }
        );
      }
      queryClient.invalidateQueries({
        queryKey: productsQueryKey(variables.storeId),
      });
      if (variables.productId) {
        queryClient.invalidateQueries({
          queryKey: productQueryKey(variables.storeId, variables.productId),
        });
      }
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
    { storeId: string; productId: string }
  >,
) {
  const queryClient = useQueryClient();

  return useMutation<void, ApiError, { storeId: string; productId: string }>({
    mutationFn: ({ storeId, productId }) =>
      deleteProductService(storeId, productId),
    ...options,
    onSuccess: (...args) => {
      const [, variables] = args;
      queryClient.invalidateQueries({
        queryKey: productsQueryKey(variables.storeId),
      });
      if (variables.productId) {
        queryClient.removeQueries({
          queryKey: productQueryKey(variables.storeId, variables.productId),
        });
      }
      options?.onSuccess?.(...args);
    },
  });
}
