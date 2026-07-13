"use client";

import {
  useQuery,
  useMutation,
  useQueryClient,
  type UseMutationOptions,
} from "@tanstack/react-query";
import {
  getStorefrontSections,
  createStorefrontSection,
  updateStorefrontSection,
  deleteStorefrontSection,
  reorderStorefrontSections,
  getCheckoutFields,
  updateCheckoutField,
  seedCheckoutFields,
  getAppearance,
  updateAppearance,
  getStoreMenus,
  createStoreMenu,
  updateStoreMenu,
  deleteStoreMenu,
  reorderStoreMenus,
} from "@/services/storefront.service";
import type {
  StorefrontSection,
  StorefrontSectionLayout,
  CheckoutField,
  StoreAppearance,
  StoreMenu,
} from "@/types/storefront";
import type { ApiError } from "@/lib/https";

// Helper to invalidate both admin design queries and public landing cache for live mobile preview updates
function useInvalidateDesign(storeId: string) {
  const queryClient = useQueryClient();
  return {
    invalidateAll: () => {
      queryClient.invalidateQueries({ queryKey: ["storefront-sections", storeId] });
      queryClient.invalidateQueries({ queryKey: ["checkout-fields", storeId] });
      queryClient.invalidateQueries({ queryKey: ["appearance", storeId] });
      queryClient.invalidateQueries({ queryKey: ["store-menus", storeId] });
      queryClient.invalidateQueries({ queryKey: ["public-landing"] });
      queryClient.invalidateQueries({ queryKey: ["store", storeId] });
    },
  };
}

// ── Sections Hooks ──

export const storefrontSectionsQueryKey = (storeId: string) =>
  ["storefront-sections", storeId] as const;

export function useStorefrontSections(storeId: string) {
  const { data, isLoading, isError, error } = useQuery({
    queryKey: storefrontSectionsQueryKey(storeId),
    queryFn: () => getStorefrontSections(storeId),
    enabled: Boolean(storeId),
    staleTime: 5 * 60 * 1000,
  });

  return {
    sections: data ?? [],
    isLoading,
    isError,
    error,
  };
}

export function useCreateStorefrontSection(
  storeId: string,
  options?: UseMutationOptions<
    StorefrontSection,
    ApiError,
    { categoryId: string; layout?: StorefrontSectionLayout; featureProducts?: boolean }
  >,
) {
  const { invalidateAll } = useInvalidateDesign(storeId);
  return useMutation({
    mutationFn: (payload) => createStorefrontSection(storeId, payload),
    ...options,
    onSuccess: (...args) => {
      invalidateAll();
      options?.onSuccess?.(...args);
    },
  });
}

export function useUpdateStorefrontSection(
  storeId: string,
  options?: UseMutationOptions<
    StorefrontSection,
    ApiError,
    { sectionId: string; categoryId?: string; layout?: StorefrontSectionLayout; featureProducts?: boolean }
  >,
) {
  const { invalidateAll } = useInvalidateDesign(storeId);
  return useMutation({
    mutationFn: ({ sectionId, ...payload }) =>
      updateStorefrontSection(storeId, sectionId, payload),
    ...options,
    onSuccess: (...args) => {
      invalidateAll();
      options?.onSuccess?.(...args);
    },
  });
}

export function useDeleteStorefrontSection(
  storeId: string,
  options?: UseMutationOptions<void, ApiError, string>,
) {
  const { invalidateAll } = useInvalidateDesign(storeId);
  return useMutation({
    mutationFn: (sectionId) => deleteStorefrontSection(storeId, sectionId),
    ...options,
    onSuccess: (...args) => {
      invalidateAll();
      options?.onSuccess?.(...args);
    },
  });
}

export function useReorderStorefrontSections(
  storeId: string,
  options?: UseMutationOptions<StorefrontSection[], ApiError, string[]>,
) {
  const { invalidateAll } = useInvalidateDesign(storeId);
  return useMutation({
    mutationFn: (orderedIds) => reorderStorefrontSections(storeId, orderedIds),
    ...options,
    onSuccess: (...args) => {
      invalidateAll();
      options?.onSuccess?.(...args);
    },
  });
}

// ── Checkout Fields Hooks ──

export const checkoutFieldsQueryKey = (storeId: string) =>
  ["checkout-fields", storeId] as const;

export function useCheckoutFields(storeId: string) {
  const { data, isLoading, isError, error } = useQuery({
    queryKey: checkoutFieldsQueryKey(storeId),
    queryFn: () => getCheckoutFields(storeId),
    enabled: Boolean(storeId),
    staleTime: 5 * 60 * 1000,
  });

  return {
    fields: data ?? [],
    isLoading,
    isError,
    error,
  };
}

export function useUpdateCheckoutField(
  storeId: string,
  options?: UseMutationOptions<
    CheckoutField,
    ApiError,
    { fieldId: string; payload: Partial<CheckoutField> }
  >,
) {
  const { invalidateAll } = useInvalidateDesign(storeId);
  return useMutation({
    mutationFn: ({ fieldId, payload }) => updateCheckoutField(storeId, fieldId, payload),
    ...options,
    onSuccess: (...args) => {
      invalidateAll();
      options?.onSuccess?.(...args);
    },
  });
}

export function useSeedCheckoutFields(
  storeId: string,
  options?: UseMutationOptions<CheckoutField[], ApiError, void>,
) {
  const { invalidateAll } = useInvalidateDesign(storeId);
  return useMutation({
    mutationFn: () => seedCheckoutFields(storeId),
    ...options,
    onSuccess: (...args) => {
      invalidateAll();
      options?.onSuccess?.(...args);
    },
  });
}

// ── Appearance Hooks ──

export const appearanceQueryKey = (storeId: string) =>
  ["appearance", storeId] as const;

export function useAppearance(storeId: string) {
  const { data, isLoading, isError, error } = useQuery({
    queryKey: appearanceQueryKey(storeId),
    queryFn: () => getAppearance(storeId),
    enabled: Boolean(storeId),
    staleTime: 5 * 60 * 1000,
  });

  return {
    appearance: data ?? null,
    isLoading,
    isError,
    error,
  };
}

export function useUpdateAppearance(
  storeId: string,
  options?: UseMutationOptions<StoreAppearance, ApiError, Partial<StoreAppearance>>,
) {
  const { invalidateAll } = useInvalidateDesign(storeId);
  return useMutation({
    mutationFn: (payload) => updateAppearance(storeId, payload),
    ...options,
    onSuccess: (...args) => {
      invalidateAll();
      options?.onSuccess?.(...args);
    },
  });
}

// ── Menus Hooks ──

export const storeMenusQueryKey = (storeId: string) =>
  ["store-menus", storeId] as const;

export function useStoreMenus(storeId: string) {
  const { data, isLoading, isError, error } = useQuery({
    queryKey: storeMenusQueryKey(storeId),
    queryFn: () => getStoreMenus(storeId),
    enabled: Boolean(storeId),
    staleTime: 5 * 60 * 1000,
  });

  return {
    menus: data ?? [],
    isLoading,
    isError,
    error,
  };
}

export function useCreateStoreMenu(
  storeId: string,
  options?: UseMutationOptions<StoreMenu, ApiError, { label: string; link: string }>,
) {
  const { invalidateAll } = useInvalidateDesign(storeId);
  return useMutation({
    mutationFn: (payload) => createStoreMenu(storeId, payload),
    ...options,
    onSuccess: (...args) => {
      invalidateAll();
      options?.onSuccess?.(...args);
    },
  });
}

export function useUpdateStoreMenu(
  storeId: string,
  options?: UseMutationOptions<StoreMenu, ApiError, { menuId: string; label?: string; link?: string }>,
) {
  const { invalidateAll } = useInvalidateDesign(storeId);
  return useMutation({
    mutationFn: ({ menuId, ...payload }) => updateStoreMenu(storeId, menuId, payload),
    ...options,
    onSuccess: (...args) => {
      invalidateAll();
      options?.onSuccess?.(...args);
    },
  });
}

export function useDeleteStoreMenu(
  storeId: string,
  options?: UseMutationOptions<void, ApiError, string>,
) {
  const { invalidateAll } = useInvalidateDesign(storeId);
  return useMutation({
    mutationFn: (menuId) => deleteStoreMenu(storeId, menuId),
    ...options,
    onSuccess: (...args) => {
      invalidateAll();
      options?.onSuccess?.(...args);
    },
  });
}

export function useReorderStoreMenus(
  storeId: string,
  options?: UseMutationOptions<StoreMenu[], ApiError, string[]>,
) {
  const { invalidateAll } = useInvalidateDesign(storeId);
  return useMutation({
    mutationFn: (orderedIds) => reorderStoreMenus(storeId, orderedIds),
    ...options,
    onSuccess: (...args) => {
      invalidateAll();
      options?.onSuccess?.(...args);
    },
  });
}
