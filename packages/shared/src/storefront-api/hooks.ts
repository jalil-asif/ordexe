"use client";

import {
  useQuery,
  useInfiniteQuery,
  useMutation,
  type UseMutationOptions,
} from "@tanstack/react-query";
import {
  getPublicLandingData,
  getPublicProducts,
  getPublicProductDetail,
  getPublicCheckoutConfig,
  validateDiscountCode,
  placeCheckoutOrder,
  getPublicDeliveryOptions,
  getPublicOrderById,
  type DiscountQuotePayload,
} from "./public";
import type {
  ValidateDiscountResponse,
  CheckoutOrderResponse,
  PublicLandingData,
  StorefrontProduct,
  CheckoutField,
} from "../types/storefront";
import type { ApiError } from "../lib/https";
import { getBrandColor } from "../lib/format";

export const publicLandingQueryKey = (storeSlug: string) =>
  ["public-landing", storeSlug] as const;

export function usePublicLanding(
  storeSlug: string,
  options?: { enabled?: boolean; initialData?: PublicLandingData | null },
) {
  const { data, isLoading, isError, error } = useQuery({
    queryKey: publicLandingQueryKey(storeSlug),
    queryFn: () => getPublicLandingData(storeSlug),
    staleTime: 60 * 1000,
    enabled: options?.enabled ?? Boolean(storeSlug),
    initialData: options?.initialData ?? undefined,
  });

  const store = data?.store;
  const brandColor = getBrandColor(store?.brandColor);
  const currency = store?.currency || "BDT";

  return {
    landingData: data ?? null,
    store: store ?? null,
    brandColor,
    currency,
    menus: data?.menus ?? [],
    sections: data?.sections ?? [],
    categories: data?.categories ?? [],
    isLoading,
    isError,
    error,
  };
}

type PublicProductsResponse = Awaited<ReturnType<typeof getPublicProducts>>;

export function usePublicProducts(
  storeSlug: string,
  query?: {
    /** A category id or slug. */
    categoryId?: number | string;
    search?: string;
    page?: number;
    limit?: number;
  },
  options?: { initialData?: PublicProductsResponse | null },
) {
  return useQuery({
    queryKey: ["public-products", storeSlug, query] as const,
    queryFn: () => getPublicProducts(storeSlug, query),
    enabled: Boolean(storeSlug),
    staleTime: 60 * 1000,
    initialData: options?.initialData ?? undefined,
  });
}

/**
 * A category's products a page at a time, for "Load more". `initialPage` is
 * the first page as rendered on the server.
 */
export function usePublicProductPages(
  storeSlug: string,
  /** A category id or slug, or "all". */
  categoryId: number | string,
  options?: {
    initialPage?: PublicProductsResponse | null;
    /** Product name search; the query is off while it is blank. */
    search?: string;
  },
) {
  const initialPage = options?.initialPage;
  const search = options?.search?.trim() || undefined;
  const isSearch = options?.search !== undefined;
  return useInfiniteQuery({
    queryKey: ["public-product-pages", storeSlug, categoryId, search] as const,
    queryFn: ({ pageParam }) =>
      getPublicProducts(storeSlug, { categoryId, search, page: pageParam }),
    initialPageParam: 1,
    getNextPageParam: (last) =>
      last.meta.currentPage < last.meta.totalPages ? last.meta.currentPage + 1 : undefined,
    enabled: Boolean(storeSlug) && (!isSearch || Boolean(search)),
    staleTime: 60 * 1000,
    initialData: initialPage
      ? { pages: [initialPage], pageParams: [1] }
      : undefined,
  });
}

export function usePublicProductDetail(
  storeSlug: string,
  productSlugOrPublicId: string,
  options?: { initialData?: StorefrontProduct | null },
) {
  return useQuery({
    queryKey: ["public-product", storeSlug, productSlugOrPublicId] as const,
    queryFn: () => getPublicProductDetail(storeSlug, productSlugOrPublicId),
    enabled: Boolean(storeSlug && productSlugOrPublicId),
    staleTime: 60 * 1000,
    initialData: options?.initialData ?? undefined,
  });
}

export function usePublicCheckoutConfig(
  storeSlug: string,
  options?: { initialData?: CheckoutField[] | null },
) {
  const { data, isLoading, isError, error } = useQuery({
    queryKey: ["checkout-config", storeSlug] as const,
    queryFn: () => getPublicCheckoutConfig(storeSlug),
    enabled: Boolean(storeSlug),
    staleTime: 60 * 1000,
    initialData: options?.initialData ?? undefined,
  });

  return {
    fieldsConfig: data ?? [],
    isLoading,
    isError,
    error,
  };
}

export type ValidateDiscountCodePayload = DiscountQuotePayload;

export const discountQuoteQueryKey = (storeSlug: string) =>
  ["discount-quote", storeSlug] as const;

/**
 * Live discount for the cart, re-quoted when the cart or code changes: the
 * applied code, or the store's automatic discount when there is none.
 */
export function useDiscountQuote(
  storeSlug: string,
  payload: DiscountQuotePayload,
  options: { enabled: boolean },
) {
  return useQuery({
    queryKey: [...discountQuoteQueryKey(storeSlug), payload],
    queryFn: () => validateDiscountCode(storeSlug, payload),
    enabled: options.enabled && payload.items.length > 0,
    staleTime: 30_000,
    placeholderData: (previous) => previous,
  });
}

export function useValidateDiscountCode(
  storeSlug: string,
  options?: UseMutationOptions<
    ValidateDiscountResponse,
    ApiError,
    ValidateDiscountCodePayload
  >,
) {
  return useMutation<
    ValidateDiscountResponse,
    ApiError,
    ValidateDiscountCodePayload
  >({
    mutationFn: (payload) => validateDiscountCode(storeSlug, payload),
    ...options,
  });
}

export type PlaceCheckoutOrderPayload = Parameters<
  typeof placeCheckoutOrder
>[1];

export function usePlaceCheckoutOrder(
  storeSlug: string,
  options?: UseMutationOptions<
    CheckoutOrderResponse,
    ApiError,
    PlaceCheckoutOrderPayload
  >,
) {
  return useMutation<
    CheckoutOrderResponse,
    ApiError,
    PlaceCheckoutOrderPayload
  >({
    mutationFn: (payload) => placeCheckoutOrder(storeSlug, payload),
    ...options,
  });
}

export function usePublicDeliveryOptions(storeSlug: string) {
  return useQuery({
    queryKey: ["public-delivery-options", storeSlug] as const,
    queryFn: () => getPublicDeliveryOptions(storeSlug),
    enabled: Boolean(storeSlug),
    staleTime: 60 * 1000,
  });
}

/** `orderId` is the order's publicId, as in its /orders/{publicId} link. */
export const publicOrderQueryKey = (storeSlug: string, orderId: string) =>
  ["public-order", storeSlug, orderId] as const;

export function usePublicOrder(storeSlug: string, orderId: string) {
  return useQuery({
    queryKey: publicOrderQueryKey(storeSlug, orderId),
    queryFn: () => getPublicOrderById(storeSlug, orderId),
    enabled: Boolean(storeSlug) && Boolean(orderId),
  });
}
