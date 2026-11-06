"use client";

import {
  useQuery,
  useMutation,
  useQueryClient,
  type UseMutationOptions,
} from "@tanstack/react-query";
import {
  getStores,
  getStoreById,
  createStore as createStoreService,
  updateStore as updateStoreService,
  deleteStore as deleteStoreService,
} from "@/services/store.service";
import type { CreateStorePayload, Store, UpdateStorePayload } from "@ordexe/shared/types/store";
import type { ApiError } from "@ordexe/shared/lib/https";
import { authQueryKey } from "./use-auth";

export const storesQueryKey = ["stores"] as const;
export const storeQueryKey = (storePublicId: string) => ["stores", storePublicId] as const;

/**
 * Single source of truth for stores list against the authenticated user, backed by TanStack Query cache.
 */
export function useStores() {
  const { data: stores, isLoading, isError, error } = useQuery({
    queryKey: storesQueryKey,
    queryFn: getStores,
    retry: 1,
    staleTime: 5 * 60 * 1000,
  });

  return {
    stores: stores ?? [],
    isLoading,
    isError,
    error,
  };
}

/**
 * Hook to fetch and cache a single store by storePublicId.
 */
export function useStore(storePublicId: string) {
  const { data: store, isLoading, isError, error } = useQuery({
    queryKey: storeQueryKey(storePublicId),
    queryFn: () => getStoreById(storePublicId),
    retry: 1,
    enabled: !!storePublicId,
    staleTime: 5 * 60 * 1000,
  });

  return {
    store: store ?? null,
    isLoading,
    isError,
    error,
  };
}

/**
 * Hook to create a new storefront and automatically invalidate cached store lists.
 */
export function useCreateStore(
  options?: UseMutationOptions<Store, ApiError, CreateStorePayload>
) {
  const queryClient = useQueryClient();

  return useMutation<Store, ApiError, CreateStorePayload>({
    mutationFn: (payload) => createStoreService(payload),
    ...options,
    onSuccess: (...args) => {
      queryClient.invalidateQueries({ queryKey: storesQueryKey });
      queryClient.invalidateQueries({ queryKey: authQueryKey });
      options?.onSuccess?.(...args);
    },
  });
}

/**
 * Hook to update an existing storefront and automatically invalidate cached store lists and details.
 */
export function useUpdateStore(
  options?: UseMutationOptions<Store, ApiError, { storePublicId: string; payload: UpdateStorePayload }>
) {
  const queryClient = useQueryClient();

  return useMutation<Store, ApiError, { storePublicId: string; payload: UpdateStorePayload }>({
    mutationFn: ({ storePublicId, payload }) => updateStoreService(storePublicId, payload),
    ...options,
    onSuccess: (...args) => {
      queryClient.invalidateQueries({ queryKey: storesQueryKey });
      queryClient.invalidateQueries({ queryKey: authQueryKey });
      const [, variables] = args;
      if (variables?.storePublicId) {
        queryClient.invalidateQueries({ queryKey: storeQueryKey(variables.storePublicId) });
      }
      options?.onSuccess?.(...args);
    },
  });
}

/**
 * Hook to delete a storefront and automatically invalidate cached store lists.
 */
export function useDeleteStore(
  options?: UseMutationOptions<void, ApiError, string>
) {
  const queryClient = useQueryClient();

  return useMutation<void, ApiError, string>({
    mutationFn: (storePublicId) => deleteStoreService(storePublicId),
    ...options,
    onSuccess: (...args) => {
      queryClient.invalidateQueries({ queryKey: storesQueryKey });
      queryClient.invalidateQueries({ queryKey: authQueryKey });
      const [, storePublicId] = args;
      if (storePublicId) {
        queryClient.removeQueries({ queryKey: storeQueryKey(storePublicId) });
      }
      options?.onSuccess?.(...args);
    },
  });
}

/**
 * Imperatively invalidate stores state from any component or callback.
 */
export function useStoresActions() {
  const queryClient = useQueryClient();

  const invalidateStores = () => {
    queryClient.invalidateQueries({ queryKey: storesQueryKey });
    queryClient.invalidateQueries({ queryKey: authQueryKey });
  };

  const invalidateStore = (storePublicId: string) => {
    queryClient.invalidateQueries({ queryKey: storeQueryKey(storePublicId) });
  };

  return { invalidateStores, invalidateStore };
}
