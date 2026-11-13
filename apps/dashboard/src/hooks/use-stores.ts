"use client";

import { useCallback } from "react";
import {
  useQuery,
  useMutation,
  useQueryClient,
  type UseMutationOptions,
} from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import {
  getStores,
  getStoreById,
  createStore as createStoreService,
  updateStore as updateStoreService,
  getStoreDeletion,
  scheduleStoreDeletion,
  undoStoreDeletion,
  makeStoreLive,
} from "@/services/store.service";
import type { User } from "@/types/user";
import type { CreateStorePayload, Store, UpdateStorePayload } from "@ordexe/shared/types/store";
import type { ApiError } from "@ordexe/shared/lib/https";
import { authQueryKey, useAuth } from "./use-auth";
import { useRefreshBilling } from "./use-billing";
import { useUpgradePrompt } from "./use-plan-limit-handler";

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
 * Creating a store: a first one is always allowed, another only when a
 * store the user owns has Multiple stores (the API enforces the same).
 * When `locked`, `start` opens the upgrade dialog instead of the form.
 */
export function useStoreCreation() {
  const router = useRouter();
  const { user } = useAuth();
  const owned = user?.stores.filter((store) => store.isOwner) ?? [];
  const locked =
    owned.length > 0 &&
    !owned.some((store) => {
      const config = store.plan?.features["multiple-stores"];
      return Boolean(config && "enabled" in config && config.enabled);
    });
  const showUpgrade = useUpgradePrompt(owned[0]?.publicId);

  const start = useCallback(() => {
    if (locked) {
      showUpgrade("Plan limit reached", "Stores: your plan allows 1. Upgrade your plan to add more.");
      return;
    }
    router.push("/onboarding");
  }, [locked, showUpgrade, router]);
  return { locked, start };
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

const storeDeletionQueryKey = (storePublicId: string) =>
  ["stores", storePublicId, "deletion"] as const;

/** When the store would be deleted if asked now, or is to be deleted. */
export function useStoreDeletion(storePublicId: string, enabled = true) {
  return useQuery({
    queryKey: storeDeletionQueryKey(storePublicId),
    queryFn: () => getStoreDeletion(storePublicId),
    enabled: enabled && Boolean(storePublicId),
  });
}

/**
 * Schedules or undoes the store's deletion (owner only). The store's
 * `deleteAt` drives the banner and locks plan changes, so it is refetched.
 */
export function useStoreDeletionActions(storePublicId: string) {
  const queryClient = useQueryClient();
  const refreshBilling = useRefreshBilling();
  const onSuccess = () => {
    queryClient.invalidateQueries({ queryKey: storeQueryKey(storePublicId) });
    queryClient.invalidateQueries({ queryKey: storeDeletionQueryKey(storePublicId) });
    // Scheduling voids the open invoice and stops renewals.
    void refreshBilling();
  };
  return {
    schedule: useMutation<unknown, ApiError>({
      mutationFn: () => scheduleStoreDeletion(storePublicId),
      onSuccess,
    }),
    undo: useMutation<unknown, ApiError>({
      mutationFn: () => undoStoreDeletion(storePublicId),
      onSuccess,
    }),
  };
}

/** Keeps this store live; the owner's other stores pause in its place. */
export function useMakeStoreLive(storePublicId: string) {
  const queryClient = useQueryClient();
  return useMutation<User, ApiError>({
    mutationFn: () => makeStoreLive(storePublicId),
    onSuccess: (user) => queryClient.setQueryData(authQueryKey, user),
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
