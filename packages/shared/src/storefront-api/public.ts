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
  BagLine,
  CartQuote,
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

/** A page's slug and when it last changed, in seconds since 1970. */
type SitemapEntry = [slug: string, updatedAt: number];

/**
 * The pages a store's sitemap lists: its active categories and visible
 * products; null for a store that keeps itself out of search engines.
 */
export const getPublicSitemap = (storeSlug: string) =>
  api.get<{ categories: SitemapEntry[]; products: SitemapEntry[] } | null>(
    `/s/${encodeURIComponent(storeSlug)}/sitemap`,
    PUBLIC_REQUEST,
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

export interface CartQuotePayload {
  code?: string;
  items: { productId: string; variantId?: string; quantity: number }[];
}

export type ValidateDiscountPayload = CartQuotePayload & { code: string };

/** Which lines of the bag the store can't sell any more, and nothing else: what the bag page asks. */
export const checkAvailability = (storeSlug: string, items: BagLine[]) =>
  api.post<{ unavailable: BagLine[] }>(
    `/s/${encodeURIComponent(storeSlug)}/check-availability`,
    { items },
    PUBLIC_REQUEST,
  );

/**
 * Prices the bag on the server: the catalog's prices, the lines the store can't
 * sell any more (`unavailable`), and the discount: the code's if one is sent,
 * else the automatic one. What checkout asks.
 */
export const quoteCart = (
  storeSlug: string,
  payload: CartQuotePayload
) =>
  api.post<CartQuote>(
    `/s/${encodeURIComponent(storeSlug)}/quote`,
    payload,
    PUBLIC_REQUEST,
  );

/** Applying a code: the bag quoted with it, or an error saying why it can't be used. */
export const validateDiscountCode = (
  storeSlug: string,
  payload: ValidateDiscountPayload
) =>
  api.post<CartQuote>(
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

export const getPublicDeliveryOptions = (storeSlug: string) =>
  api.get<DeliveryOption[]>(`/s/${encodeURIComponent(storeSlug)}/delivery-options`, PUBLIC_REQUEST);

/** `orderId` is the order's publicId. */
export const getPublicOrderById = (storeSlug: string, orderId: string) =>
  api.get<PublicOrder>(`/s/${encodeURIComponent(storeSlug)}/orders/${encodeURIComponent(orderId)}`, PUBLIC_REQUEST);
