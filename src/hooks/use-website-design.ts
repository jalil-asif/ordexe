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
  type CreateSectionPayload,
  type UpdateSectionPayload,
} from "@/services/storefront.service";

import { categoriesQueryKey } from "@/hooks/use-categories";
import type {
  StorefrontSection,
  StorefrontSectionLayout,
  CheckoutField,
  StoreAppearance,
  StoreMenu,
} from "@/types/storefront";
import type { ProductCategory } from "@/types/product";
import type { ApiError } from "@/lib/https";

export const storefrontSectionsQueryKey = (storeId: string) =>
  ["storefront-sections", storeId] as const;

export const checkoutFieldsQueryKey = (storeId: string) =>
  ["checkout-fields", storeId] as const;

export const appearanceQueryKey = (storeId: string) =>
  ["appearance", storeId] as const;

export const storeMenusQueryKey = (storeId: string) =>
  ["store-menus", storeId] as const;

const STALE_TIME = 5 * 60 * 1000;

/**
 * Scoped invalidation: each mutation refreshes only its own admin query plus
 * the public landing cache (which powers the live phone preview). Appearance
 * additionally refreshes the store record since it edits name/slug/logo shown
 * across the admin UI.
 */
function useInvalidateDesign(
  storeId: string,
  scope: "sections" | "checkout" | "appearance" | "menus",
) {
  const queryClient = useQueryClient();
  return () => {
    const scopedKey = {
      sections: storefrontSectionsQueryKey(storeId),
      checkout: checkoutFieldsQueryKey(storeId),
      appearance: appearanceQueryKey(storeId),
      menus: storeMenusQueryKey(storeId),
    }[scope];
    queryClient.invalidateQueries({ queryKey: scopedKey });
    queryClient.invalidateQueries({ queryKey: ["public-landing"] });
    if (scope === "appearance") {
      queryClient.invalidateQueries({ queryKey: ["store", storeId] });
    }
  };
}

// ── Sections Hooks ──

export function useStorefrontSections(storeId: string) {
  const { data, isLoading, isError, error } = useQuery({
    queryKey: storefrontSectionsQueryKey(storeId),
    queryFn: () => getStorefrontSections(storeId),
    enabled: Boolean(storeId),
    staleTime: STALE_TIME,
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
    CreateSectionPayload
  >,
) {
  const invalidate = useInvalidateDesign(storeId, "sections");
  return useMutation({
    mutationFn: (payload) => createStorefrontSection(storeId, payload),
    ...options,
    onSuccess: (...args) => {
      invalidate();
      options?.onSuccess?.(...args);
    },
  });
}

type UpdateSectionVariables = UpdateSectionPayload & {
  sectionId: string;
};

type SectionsSnapshot = { previous?: StorefrontSection[] };

export function useUpdateStorefrontSection(
  storeId: string,
  options?: UseMutationOptions<
    StorefrontSection,
    ApiError,
    UpdateSectionVariables,
    SectionsSnapshot
  >,
) {
  const queryClient = useQueryClient();
  const invalidate = useInvalidateDesign(storeId, "sections");
  return useMutation({
    mutationFn: ({ sectionId, ...payload }) =>
      updateStorefrontSection(storeId, sectionId, payload),
    ...options,
    // Optimistically apply the patch so layout/feature toggles respond
    // instantly; rolled back on error, reconciled on settle.
    onMutate: async ({ sectionId, ...patch }) => {
      const queryKey = storefrontSectionsQueryKey(storeId);
      await queryClient.cancelQueries({ queryKey });
      const previous =
        queryClient.getQueryData<StorefrontSection[]>(queryKey);

      if (previous) {
        const categories =
          queryClient.getQueryData<ProductCategory[]>(
            categoriesQueryKey(storeId),
          ) ?? [];
        queryClient.setQueryData<StorefrontSection[]>(
          queryKey,
          previous.map((section) => {
            if (section.id !== sectionId) return section;
            const nextCategory = patch.categoryId
              ? (categories.find((c) => c.id === patch.categoryId) ??
                section.category)
              : patch.categoryId === null
                ? undefined
                : section.category;
            const nextConfig = patch.config
              ? { ...(section.config || {}), ...patch.config }
              : section.config;
            return {
              ...section,
              ...patch,
              config: nextConfig,
              category: nextCategory,
            };
          }),
        );
      }
      return { previous };
    },
    onError: (err, variables, onMutateResult, context) => {
      if (onMutateResult?.previous) {
        queryClient.setQueryData(
          storefrontSectionsQueryKey(storeId),
          onMutateResult.previous,
        );
      }
      options?.onError?.(err, variables, onMutateResult, context);
    },
    onSuccess: (...args) => {
      invalidate();
      options?.onSuccess?.(...args);
    },
  });
}

export function useDeleteStorefrontSection(
  storeId: string,
  options?: UseMutationOptions<void, ApiError, string>,
) {
  const invalidate = useInvalidateDesign(storeId, "sections");
  return useMutation({
    mutationFn: (sectionId) => deleteStorefrontSection(storeId, sectionId),
    ...options,
    onSuccess: (...args) => {
      invalidate();
      options?.onSuccess?.(...args);
    },
  });
}

export function useReorderStorefrontSections(
  storeId: string,
  options?: UseMutationOptions<
    StorefrontSection[],
    ApiError,
    string[],
    SectionsSnapshot
  >,
) {
  const queryClient = useQueryClient();
  const invalidate = useInvalidateDesign(storeId, "sections");
  return useMutation({
    mutationFn: (orderedIds) => reorderStorefrontSections(storeId, orderedIds),
    ...options,
    // Optimistic reorder: the list re-sorts immediately instead of waiting
    // for the server roundtrip.
    onMutate: async (orderedIds) => {
      const queryKey = storefrontSectionsQueryKey(storeId);
      await queryClient.cancelQueries({ queryKey });
      const previous =
        queryClient.getQueryData<StorefrontSection[]>(queryKey);

      if (previous) {
        const byId = new Map(previous.map((s) => [s.id, s]));
        queryClient.setQueryData<StorefrontSection[]>(
          queryKey,
          orderedIds
            .map((id) => byId.get(id))
            .filter((s): s is StorefrontSection => Boolean(s)),
        );
      }
      return { previous };
    },
    onError: (err, variables, onMutateResult, context) => {
      if (onMutateResult?.previous) {
        queryClient.setQueryData(
          storefrontSectionsQueryKey(storeId),
          onMutateResult.previous,
        );
      }
      options?.onError?.(err, variables, onMutateResult, context);
    },
    onSuccess: (...args) => {
      invalidate();
      options?.onSuccess?.(...args);
    },
  });
}

// ── Checkout Fields Hooks ──

export function useCheckoutFields(storeId: string) {
  const { data, isLoading, isError, error } = useQuery({
    queryKey: checkoutFieldsQueryKey(storeId),
    queryFn: () => getCheckoutFields(storeId),
    enabled: Boolean(storeId),
    staleTime: STALE_TIME,
  });

  return {
    fields: data ?? [],
    isLoading,
    isError,
    error,
  };
}

type CheckoutFieldsSnapshot = { previous?: CheckoutField[] };

export function useUpdateCheckoutField(
  storeId: string,
  options?: UseMutationOptions<
    CheckoutField,
    ApiError,
    { fieldId: string; payload: Partial<CheckoutField> },
    CheckoutFieldsSnapshot
  >,
) {
  const queryClient = useQueryClient();
  const invalidate = useInvalidateDesign(storeId, "checkout");
  return useMutation({
    mutationFn: ({ fieldId, payload }) =>
      updateCheckoutField(storeId, fieldId, payload),
    ...options,
    // Optimistic patch so enable/require switches flip instantly.
    onMutate: async ({ fieldId, payload }) => {
      const queryKey = checkoutFieldsQueryKey(storeId);
      await queryClient.cancelQueries({ queryKey });
      const previous = queryClient.getQueryData<CheckoutField[]>(queryKey);

      if (previous) {
        queryClient.setQueryData<CheckoutField[]>(
          queryKey,
          previous.map((field) =>
            field.id === fieldId ? { ...field, ...payload } : field,
          ),
        );
      }
      return { previous };
    },
    onError: (err, variables, onMutateResult, context) => {
      if (onMutateResult?.previous) {
        queryClient.setQueryData(
          checkoutFieldsQueryKey(storeId),
          onMutateResult.previous,
        );
      }
      options?.onError?.(err, variables, onMutateResult, context);
    },
    onSuccess: (...args) => {
      invalidate();
      options?.onSuccess?.(...args);
    },
  });
}

export function useSeedCheckoutFields(
  storeId: string,
  options?: UseMutationOptions<CheckoutField[], ApiError, void>,
) {
  const invalidate = useInvalidateDesign(storeId, "checkout");
  return useMutation({
    mutationFn: () => seedCheckoutFields(storeId),
    ...options,
    onSuccess: (...args) => {
      invalidate();
      options?.onSuccess?.(...args);
    },
  });
}

// ── Appearance Hooks ──

export function useAppearance(storeId: string) {
  const { data, isLoading, isError, error } = useQuery({
    queryKey: appearanceQueryKey(storeId),
    queryFn: () => getAppearance(storeId),
    enabled: Boolean(storeId),
    staleTime: STALE_TIME,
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
  options?: UseMutationOptions<
    StoreAppearance,
    ApiError,
    Partial<StoreAppearance>
  >,
) {
  const invalidate = useInvalidateDesign(storeId, "appearance");
  return useMutation({
    mutationFn: (payload) => updateAppearance(storeId, payload),
    ...options,
    onSuccess: (...args) => {
      invalidate();
      options?.onSuccess?.(...args);
    },
  });
}

// ── Menus Hooks ──

export function useStoreMenus(storeId: string) {
  const { data, isLoading, isError, error } = useQuery({
    queryKey: storeMenusQueryKey(storeId),
    queryFn: () => getStoreMenus(storeId),
    enabled: Boolean(storeId),
    staleTime: STALE_TIME,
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
  options?: UseMutationOptions<
    StoreMenu,
    ApiError,
    { label: string; link: string }
  >,
) {
  const invalidate = useInvalidateDesign(storeId, "menus");
  return useMutation({
    mutationFn: (payload) => createStoreMenu(storeId, payload),
    ...options,
    onSuccess: (...args) => {
      invalidate();
      options?.onSuccess?.(...args);
    },
  });
}

export function useUpdateStoreMenu(
  storeId: string,
  options?: UseMutationOptions<
    StoreMenu,
    ApiError,
    { menuId: string; label?: string; link?: string }
  >,
) {
  const invalidate = useInvalidateDesign(storeId, "menus");
  return useMutation({
    mutationFn: ({ menuId, ...payload }) =>
      updateStoreMenu(storeId, menuId, payload),
    ...options,
    onSuccess: (...args) => {
      invalidate();
      options?.onSuccess?.(...args);
    },
  });
}

export function useDeleteStoreMenu(
  storeId: string,
  options?: UseMutationOptions<void, ApiError, string>,
) {
  const invalidate = useInvalidateDesign(storeId, "menus");
  return useMutation({
    mutationFn: (menuId) => deleteStoreMenu(storeId, menuId),
    ...options,
    onSuccess: (...args) => {
      invalidate();
      options?.onSuccess?.(...args);
    },
  });
}

type MenusSnapshot = { previous?: StoreMenu[] };

export function useReorderStoreMenus(
  storeId: string,
  options?: UseMutationOptions<StoreMenu[], ApiError, string[], MenusSnapshot>,
) {
  const queryClient = useQueryClient();
  const invalidate = useInvalidateDesign(storeId, "menus");
  return useMutation({
    mutationFn: (orderedIds) => reorderStoreMenus(storeId, orderedIds),
    ...options,
    // Optimistic reorder, mirroring useReorderStorefrontSections.
    onMutate: async (orderedIds) => {
      const queryKey = storeMenusQueryKey(storeId);
      await queryClient.cancelQueries({ queryKey });
      const previous = queryClient.getQueryData<StoreMenu[]>(queryKey);

      if (previous) {
        const byId = new Map(previous.map((m) => [m.id, m]));
        queryClient.setQueryData<StoreMenu[]>(
          queryKey,
          orderedIds
            .map((id) => byId.get(id))
            .filter((m): m is StoreMenu => Boolean(m)),
        );
      }
      return { previous };
    },
    onError: (err, variables, onMutateResult, context) => {
      if (onMutateResult?.previous) {
        queryClient.setQueryData(storeMenusQueryKey(storeId), onMutateResult.previous);
      }
      options?.onError?.(err, variables, onMutateResult, context);
    },
    onSuccess: (...args) => {
      invalidate();
      options?.onSuccess?.(...args);
    },
  });
}
