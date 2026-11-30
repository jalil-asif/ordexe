/**
 * The public storefront API: what a store page reads and the checkout
 * sends. Server components use the cached readers; hooks.ts wraps the rest.
 */
import { cache } from "react";
import { api } from "../lib/https";
import type { PublicOrder } from "../types/order";
import type { Paginated } from "../types/pagination";
import type {
  CheckoutField,
  PublicLandingData,
  StorefrontProduct,
  ValidateDiscountResponse,
  CheckoutOrderResponse,
  DeliveryOption,
} from "../types/storefront";

// ── Public Customer Storefront APIs ──
// Called from store hosts (subdomains, custom domains), which the API allows
// without credentials; no cookies are needed for public endpoints.
export const PUBLIC_REQUEST = { withCredentials: false } as const;

export const getPublicLandingData = (storeSlug: string) =>
  api.get<PublicLandingData>(`/s/${encodeURIComponent(storeSlug)}`, PUBLIC_REQUEST);

export const getCachedPublicLandingData = cache((storeSlug: string) =>
  getPublicLandingData(storeSlug)
);

export const getPublicProducts = (
  storeSlug: string,
  // categoryId: a category's publicId or slug
  query: { categoryId?: string; search?: string; page?: number; limit?: number } = {}
) =>
  api.get<Paginated<StorefrontProduct>>(`/s/${encodeURIComponent(storeSlug)}/products`, {
    ...PUBLIC_REQUEST,
    params: query,
  });

export const getPublicProductDetail = (storeSlug: string, productSlugOrPublicId: string) =>
  api.get<StorefrontProduct>(
    `/s/${encodeURIComponent(storeSlug)}/products/${encodeURIComponent(productSlugOrPublicId)}`,
    PUBLIC_REQUEST,
  );

// Per-request deduped server fetchers so generateMetadata, layout, and page
// share one API call, and pages can hydrate client queries via initialData.
export const getCachedPublicProductDetail = cache(getPublicProductDetail);

export const getCachedPublicCategoryProducts = cache(
  (storeSlug: string, categoryId: string) =>
    getPublicProducts(storeSlug, { categoryId })
);

export const getCachedPublicCheckoutConfig = cache((storeSlug: string) =>
  getPublicCheckoutConfig(storeSlug)
);

export const getPublicCheckoutConfig = (storeSlug: string) =>
  api.get<CheckoutField[]>(`/s/${encodeURIComponent(storeSlug)}/checkout-config`, PUBLIC_REQUEST);

export interface DiscountQuotePayload {
  code?: string;
  items: { productId: string; variantId?: string; quantity: number }[];
}

/** Prices the cart on the server; without a code, returns the automatic discount. */
export const validateDiscountCode = (
  storeSlug: string,
  payload: DiscountQuotePayload
) =>
  api.post<ValidateDiscountResponse>(
    `/s/${encodeURIComponent(storeSlug)}/validate-discount`,
    payload,
    PUBLIC_REQUEST,
  );

export const placeCheckoutOrder = (
  storeSlug: string,
  payload: {
    customerName: string;
    customerPhone?: string;
    customerEmail?: string;
    customerAddress?: string;
    deliveryOptionId?: string;
    discountCode?: string;
    note?: string;
    items: { productId: string; variantId?: string; quantity: number }[];
  }
) =>
  api.post<CheckoutOrderResponse>(
    `/s/${encodeURIComponent(storeSlug)}/checkout`,
    payload,
    PUBLIC_REQUEST,
  );

/**
 * A bag the store couldn't take: its plan's orders for the month are used
 * up. The merchant sees how many and their value; the server prices them.
 */
export const recordMissedOrder = (
  storeSlug: string,
  items: { productId: string; variantId?: string; quantity: number }[],
) =>
  api.post<void>(
    `/s/${encodeURIComponent(storeSlug)}/missed-orders`,
    { items },
    PUBLIC_REQUEST,
  );

export const getPublicDeliveryOptions = (storeSlug: string) =>
  api.get<DeliveryOption[]>(`/s/${encodeURIComponent(storeSlug)}/delivery-options`, PUBLIC_REQUEST);

/** `orderId` is the order's publicId. */
export const getPublicOrderById = (storeSlug: string, orderId: string) =>
  api.get<PublicOrder>(`/s/${encodeURIComponent(storeSlug)}/orders/${encodeURIComponent(orderId)}`, PUBLIC_REQUEST);
