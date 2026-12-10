"use client";

import {
  useQuery,
  useMutation,
  type UseMutationOptions,
} from "@tanstack/react-query";
import {
  getPublicLandingData,
  getPublicCheckoutConfig,
  checkAvailability,
  quoteCart,
  validateDiscountCode,
  placeCheckoutOrder,
  getPublicDeliveryOptions,
  getPublicOrderById,
  type CartQuotePayload,
  type ValidateDiscountPayload,
} from "./public";
import type {
  BagLine,
  CartQuote,
  CheckoutOrderResponse,
  PublicLandingData,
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

/** Everything the server says about this store's bag: its availability and its quotes. */
export const bagQueryKey = (storeSlug: string) => ["bag", storeSlug] as const;

/** The quote of this bag and code: what `useCartQuote` asks for, and where an applied code's answer is kept. */
export const cartQuoteKey = (
  storeSlug: string,
  payload: CartQuotePayload,
) => [...bagQueryKey(storeSlug), "quote", payload] as const;

/** Which lines of the bag the store can't sell any more, as `useAvailability` asks. */
export const availabilityKey = (storeSlug: string, items: BagLine[]) =>
  [...bagQueryKey(storeSlug), "availability", items] as const;

/**
 * The lines of the bag the store can't sell any more, and nothing else: what
 * the bag page needs. Asked again when its lines change, and every time the
 * page opens: checkout sends the shopper back here when it finds a line gone,
 * and an answer kept from a moment ago would say nothing is wrong.
 */
export function useAvailability(
  storeSlug: string,
  items: BagLine[],
  options: { enabled: boolean },
) {
  return useQuery({
    queryKey: availabilityKey(storeSlug, items),
    queryFn: () => checkAvailability(storeSlug, items),
    enabled: options.enabled && items.length > 0,
    refetchOnMount: "always",
    placeholderData: (previous) => previous,
  });
}

/**
 * The bag priced by the server, asked again when its lines or the applied code
 * change: prices, the lines the store can't sell, and the discount (the
 * applied code's, or the automatic one when there is none).
 */
export function useCartQuote(
  storeSlug: string,
  payload: CartQuotePayload,
  options: { enabled: boolean },
) {
  return useQuery({
    queryKey: cartQuoteKey(storeSlug, payload),
    queryFn: () => quoteCart(storeSlug, payload),
    enabled: options.enabled && payload.items.length > 0,
    staleTime: 30_000,
    placeholderData: (previous) => previous,
  });
}

/** Applying a code: its discount on the bag, or an error saying why it can't be used. */
export function useValidateDiscountCode(
  storeSlug: string,
  options?: UseMutationOptions<
    CartQuote,
    ApiError,
    ValidateDiscountPayload
  >,
) {
  return useMutation<
    CartQuote,
    ApiError,
    ValidateDiscountPayload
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
