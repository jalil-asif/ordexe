"use client";

import {
  useQuery,
  useMutation,
  useQueryClient,
  type UseMutationOptions,
} from "@tanstack/react-query";
import { getStorefrontSections, createStorefrontSection, updateStorefrontSection, deleteStorefrontSection, reorderStorefrontSections, getCheckoutFields, updateCheckoutField, seedCheckoutFields, getAppearance, updateAppearance, getStoreMenus, createStoreMenu, updateStoreMenu, deleteStoreMenu, reorderStoreMenus, type CreateSectionPayload, type UpdateSectionPayload } from "@/services/storefront-design.service";

import { categoriesQueryKey } from "@/hooks/use-categories";
import { storesQueryKey } from "@/hooks/use-stores";
import { authQueryKey } from "@/hooks/use-auth";
import type {
  StorefrontSection,
  CheckoutField,
  StoreAppearance,
  StoreMenu,
} from "@ordexe/shared/types/storefront";
import type { ProductCategory } from "@ordexe/shared/types/product";
import type { ApiError } from "@ordexe/shared/lib/https";

import { storefrontSectionsQueryKey } from "@/lib/query-keys";

export { storefrontSectionsQueryKey };

export const checkoutFieldsQueryKey = (storePublicId: string) =>
  ["checkout-fields", storePublicId] as const;

export const appearanceQueryKey = (storePublicId: string) =>
  ["appearance", storePublicId] as const;

export const storeMenusQueryKey = (storePublicId: string) =>
  ["store-menus", storePublicId] as const;

const STALE_TIME = 5 * 60 * 1000;

/**
 * Scoped invalidation: each mutation refreshes only its own admin query plus
 * the public landing cache (which powers the live phone preview). Appearance
 * additionally refreshes the store record since it edits name/slug/logo shown
 * across the admin UI.
 */
function useInvalidateDesign(
  storePublicId: string,
  scope: "sections" | "checkout" | "appearance" | "menus",
) {
  const queryClient = useQueryClient();
  return () => {
    const scopedKey = {
      sections: storefrontSectionsQueryKey(storePublicId),
      checkout: checkoutFieldsQueryKey(storePublicId),
      appearance: appearanceQueryKey(storePublicId),
      menus: storeMenusQueryKey(storePublicId),
    }[scope];
    queryClient.invalidateQueries({ queryKey: scopedKey });
    queryClient.invalidateQueries({ queryKey: ["public-landing"] });
    if (scope === "appearance") {
      queryClient.invalidateQueries({ queryKey: ["store", storePublicId] });
      // The sidebar and store list show the logo and name.
      queryClient.invalidateQueries({ queryKey: storesQueryKey });
      queryClient.invalidateQueries({ queryKey: authQueryKey });
    }
  };
}

// ── Sections Hooks ──

export function useStorefrontSections(storePublicId: string) {
  const { data, isLoading, isError, error } = useQuery({
    queryKey: storefrontSectionsQueryKey(storePublicId),
    queryFn: () => getStorefrontSections(storePublicId),
    enabled: Boolean(storePublicId),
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
  storePublicId: string,
  options?: UseMutationOptions<
    StorefrontSection,
    ApiError,
    CreateSectionPayload
  >,
) {
  const invalidate = useInvalidateDesign(storePublicId, "sections");
  return useMutation({
    mutationFn: (payload) => createStorefrontSection(storePublicId, payload),
    ...options,
    onSuccess: (...args) => {
      invalidate();
      options?.onSuccess?.(...args);
    },
  });
}

type UpdateSectionVariables = UpdateSectionPayload & {
  sectionPublicId: string;
};

type SectionsSnapshot = { previous?: StorefrontSection[] };

export function useUpdateStorefrontSection(
  storePublicId: string,
  options?: UseMutationOptions<
    StorefrontSection,
    ApiError,
    UpdateSectionVariables,
    SectionsSnapshot
  >,
) {
  const queryClient = useQueryClient();
  const invalidate = useInvalidateDesign(storePublicId, "sections");
  return useMutation({
    mutationFn: ({ sectionPublicId, ...payload }) =>
      updateStorefrontSection(storePublicId, sectionPublicId, payload),
    ...options,
    // Optimistically apply the patch so layout/feature toggles respond
    // instantly; rolled back on error, reconciled on settle.
    onMutate: async ({ sectionPublicId, ...patch }) => {
      const queryKey = storefrontSectionsQueryKey(storePublicId);
      await queryClient.cancelQueries({ queryKey });
      const previous = queryClient.getQueryData<StorefrontSection[]>(queryKey);

      if (previous) {
        const categories =
          queryClient.getQueryData<ProductCategory[]>(
            categoriesQueryKey(storePublicId),
          ) ?? [];
        queryClient.setQueryData<StorefrontSection[]>(
          queryKey,
          previous.map((section) => {
            if (section.publicId !== sectionPublicId) return section;
            // The patch names the category by publicId; the section keeps its id.
            const { categoryId, ...fields } = patch;
            const nextCategory = categoryId
              ? (categories.find((c) => c.publicId === categoryId) ??
                section.category)
              : categoryId === null
                ? undefined
                : section.category;
            const nextConfig = patch.config
              ? { ...(section.config || {}), ...patch.config }
              : section.config;
            return {
              ...section,
              ...fields,
              categoryId:
                categoryId === undefined
                  ? section.categoryId
                  : (nextCategory?.id ?? null),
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
          storefrontSectionsQueryKey(storePublicId),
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
  storePublicId: string,
  options?: UseMutationOptions<void, ApiError, string>,
) {
  const invalidate = useInvalidateDesign(storePublicId, "sections");
  return useMutation({
    mutationFn: (sectionPublicId) => deleteStorefrontSection(storePublicId, sectionPublicId),
    ...options,
    onSuccess: (...args) => {
      invalidate();
      options?.onSuccess?.(...args);
    },
  });
}

export function useReorderStorefrontSections(
  storePublicId: string,
  options?: UseMutationOptions<
    StorefrontSection[],
    ApiError,
    string[],
    SectionsSnapshot
  >,
) {
  const queryClient = useQueryClient();
  const invalidate = useInvalidateDesign(storePublicId, "sections");
  return useMutation({
    mutationFn: (orderedIds) => reorderStorefrontSections(storePublicId, orderedIds),
    ...options,
    // Optimistic reorder: the list re-sorts immediately instead of waiting
    // for the server roundtrip.
    onMutate: async (orderedIds) => {
      const queryKey = storefrontSectionsQueryKey(storePublicId);
      await queryClient.cancelQueries({ queryKey });
      const previous = queryClient.getQueryData<StorefrontSection[]>(queryKey);

      if (previous) {
        const byId = new Map(previous.map((s) => [s.publicId, s]));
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
          storefrontSectionsQueryKey(storePublicId),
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

export function useCheckoutFields(storePublicId: string) {
  const { data, isLoading, isError, error } = useQuery({
    queryKey: checkoutFieldsQueryKey(storePublicId),
    queryFn: () => getCheckoutFields(storePublicId),
    enabled: Boolean(storePublicId),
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
  storePublicId: string,
  options?: UseMutationOptions<
    CheckoutField,
    ApiError,
    { fieldPublicId: string; payload: Partial<CheckoutField> },
    CheckoutFieldsSnapshot
  >,
) {
  const queryClient = useQueryClient();
  const invalidate = useInvalidateDesign(storePublicId, "checkout");
  return useMutation({
    mutationFn: ({ fieldPublicId, payload }) =>
      updateCheckoutField(storePublicId, fieldPublicId, payload),
    ...options,
    // Optimistic patch so enable/require switches flip instantly.
    onMutate: async ({ fieldPublicId, payload }) => {
      const queryKey = checkoutFieldsQueryKey(storePublicId);
      await queryClient.cancelQueries({ queryKey });
      const previous = queryClient.getQueryData<CheckoutField[]>(queryKey);

      if (previous) {
        queryClient.setQueryData<CheckoutField[]>(
          queryKey,
          previous.map((field) =>
            field.publicId === fieldPublicId ? { ...field, ...payload } : field,
          ),
        );
      }
      return { previous };
    },
    onError: (err, variables, onMutateResult, context) => {
      if (onMutateResult?.previous) {
        queryClient.setQueryData(
          checkoutFieldsQueryKey(storePublicId),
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
  storePublicId: string,
  options?: UseMutationOptions<CheckoutField[], ApiError, void>,
) {
  const invalidate = useInvalidateDesign(storePublicId, "checkout");
  return useMutation({
    mutationFn: () => seedCheckoutFields(storePublicId),
    ...options,
    onSuccess: (...args) => {
      invalidate();
      options?.onSuccess?.(...args);
    },
  });
}

// ── Appearance Hooks ──

export function useAppearance(storePublicId: string) {
  const { data, isLoading, isError, error } = useQuery({
    queryKey: appearanceQueryKey(storePublicId),
    queryFn: () => getAppearance(storePublicId),
    enabled: Boolean(storePublicId),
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
  storePublicId: string,
  options?: UseMutationOptions<
    StoreAppearance,
    ApiError,
    Partial<StoreAppearance>
  >,
) {
  const invalidate = useInvalidateDesign(storePublicId, "appearance");
  return useMutation({
    mutationFn: (payload) => updateAppearance(storePublicId, payload),
    ...options,
    onSuccess: (...args) => {
      invalidate();
      options?.onSuccess?.(...args);
    },
  });
}

// ── Menus Hooks ──

export function useStoreMenus(storePublicId: string) {
  const { data, isLoading, isError, error } = useQuery({
    queryKey: storeMenusQueryKey(storePublicId),
    queryFn: () => getStoreMenus(storePublicId),
    enabled: Boolean(storePublicId),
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
  storePublicId: string,
  options?: UseMutationOptions<
    StoreMenu,
    ApiError,
    { label: string; link: string }
  >,
) {
  const invalidate = useInvalidateDesign(storePublicId, "menus");
  return useMutation({
    mutationFn: (payload) => createStoreMenu(storePublicId, payload),
    ...options,
    onSuccess: (...args) => {
      invalidate();
      options?.onSuccess?.(...args);
    },
  });
}

export function useUpdateStoreMenu(
  storePublicId: string,
  options?: UseMutationOptions<
    StoreMenu,
    ApiError,
    { menuPublicId: string; label?: string; link?: string }
  >,
) {
  const invalidate = useInvalidateDesign(storePublicId, "menus");
  return useMutation({
    mutationFn: ({ menuPublicId, ...payload }) =>
      updateStoreMenu(storePublicId, menuPublicId, payload),
    ...options,
    onSuccess: (...args) => {
      invalidate();
      options?.onSuccess?.(...args);
    },
  });
}

export function useDeleteStoreMenu(
  storePublicId: string,
  options?: UseMutationOptions<void, ApiError, string>,
) {
  const invalidate = useInvalidateDesign(storePublicId, "menus");
  return useMutation({
    mutationFn: (menuPublicId) => deleteStoreMenu(storePublicId, menuPublicId),
    ...options,
    onSuccess: (...args) => {
      invalidate();
      options?.onSuccess?.(...args);
    },
  });
}

type MenusSnapshot = { previous?: StoreMenu[] };

export function useReorderStoreMenus(
  storePublicId: string,
  options?: UseMutationOptions<StoreMenu[], ApiError, string[], MenusSnapshot>,
) {
  const queryClient = useQueryClient();
  const invalidate = useInvalidateDesign(storePublicId, "menus");
  return useMutation({
    mutationFn: (orderedIds) => reorderStoreMenus(storePublicId, orderedIds),
    ...options,
    // Optimistic reorder, mirroring useReorderStorefrontSections.
    onMutate: async (orderedIds) => {
      const queryKey = storeMenusQueryKey(storePublicId);
      await queryClient.cancelQueries({ queryKey });
      const previous = queryClient.getQueryData<StoreMenu[]>(queryKey);

      if (previous) {
        const byId = new Map(previous.map((m) => [m.publicId, m]));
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
        queryClient.setQueryData(
          storeMenusQueryKey(storePublicId),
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
