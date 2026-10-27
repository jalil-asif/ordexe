import { cache } from "react";
import { api } from "@/lib/https";
import type { PaymentMethod, PublicOrder } from "@/types/order";
import type {
  StorefrontSection,
  StorefrontSectionType,
  StorefrontSectionLayout,
  StorefrontSectionConfig,
  CheckoutField,
  StoreAppearance,
  StoreMenu,
  PublicLandingData,
  StorefrontProduct,
  ValidateDiscountResponse,
  CheckoutOrderResponse,
  DeliveryOption,
} from "@/types/storefront";

// ── Sections APIs ──
export const getStorefrontSections = (storeId: string) =>
  api.get<StorefrontSection[]>(`/stores/${storeId}/design/sections`);

export interface CreateSectionPayload {
  type?: StorefrontSectionType;
  title?: string | null;
  categoryId?: string | null;
  layout?: StorefrontSectionLayout;
  config?: StorefrontSectionConfig;
  featureProducts?: boolean;
  isVisible?: boolean;
  sortOrder?: number;
}

export interface UpdateSectionPayload {
  title?: string | null;
  categoryId?: string | null;
  layout?: StorefrontSectionLayout;
  config?: StorefrontSectionConfig;
  featureProducts?: boolean;
  isVisible?: boolean;
  sortOrder?: number;
}

export const createStorefrontSection = (
  storeId: string,
  payload: CreateSectionPayload
) => api.post<StorefrontSection>(`/stores/${storeId}/design/sections`, payload);

export const updateStorefrontSection = (
  storeId: string,
  sectionId: string,
  payload: UpdateSectionPayload
) => api.patch<StorefrontSection>(`/stores/${storeId}/design/sections/${sectionId}`, payload);


export const deleteStorefrontSection = (storeId: string, sectionId: string) =>
  api.delete<void>(`/stores/${storeId}/design/sections/${sectionId}`);

export const reorderStorefrontSections = (storeId: string, orderedIds: string[]) =>
  api.put<StorefrontSection[]>(`/stores/${storeId}/design/sections/reorder`, {
    items: orderedIds.map((id, index) => ({ id, sortOrder: index })),
  });

// ── Checkout Fields APIs ──
export const getCheckoutFields = (storeId: string) =>
  api.get<CheckoutField[]>(`/stores/${storeId}/design/checkout-fields`);

export const seedCheckoutFields = (storeId: string) =>
  api.patch<CheckoutField[]>(`/stores/${storeId}/design/checkout-fields/seed`);

export const updateCheckoutField = (
  storeId: string,
  fieldId: string,
  payload: Partial<CheckoutField>
) => api.patch<CheckoutField>(`/stores/${storeId}/design/checkout-fields/${fieldId}`, payload);

export const bulkUpdateCheckoutFields = (
  storeId: string,
  fields: { id: string; isEnabled?: boolean; isRequired?: boolean; sortOrder?: number }[]
) => api.put<CheckoutField[]>(`/stores/${storeId}/design/checkout-fields/bulk`, { fields });

// ── Appearance APIs ──
export const getAppearance = (storeId: string) =>
  api.get<StoreAppearance>(`/stores/${storeId}/design/appearance`);

export const updateAppearance = (storeId: string, payload: Partial<StoreAppearance>) =>
  api.patch<StoreAppearance>(`/stores/${storeId}/design/appearance`, payload);

// ── Menus APIs ──
export const getStoreMenus = (storeId: string) =>
  api.get<StoreMenu[]>(`/stores/${storeId}/design/menus`);

export const createStoreMenu = (storeId: string, payload: { label: string; link: string }) =>
  api.post<StoreMenu>(`/stores/${storeId}/design/menus`, payload);

export const updateStoreMenu = (
  storeId: string,
  menuId: string,
  payload: { label?: string; link?: string }
) => api.patch<StoreMenu>(`/stores/${storeId}/design/menus/${menuId}`, payload);

export const deleteStoreMenu = (storeId: string, menuId: string) =>
  api.delete<void>(`/stores/${storeId}/design/menus/${menuId}`);

export const reorderStoreMenus = (storeId: string, orderedIds: string[]) =>
  api.put<StoreMenu[]>(`/stores/${storeId}/design/menus/reorder`, {
    items: orderedIds.map((id, index) => ({ id, sortOrder: index })),
  });

// ── Public Customer Storefront APIs ──
// Called from store hosts (subdomains, custom domains), which the API allows
// without credentials; no cookies are needed for public endpoints.
export const PUBLIC_REQUEST = { withCredentials: false } as const;

export const getPublicLandingData = (storeSlug: string) =>
  api.get<PublicLandingData>(`/s/${storeSlug}`, PUBLIC_REQUEST);

export const getCachedPublicLandingData = cache((storeSlug: string) =>
  getPublicLandingData(storeSlug)
);

export const getPublicProducts = (
  storeSlug: string,
  query: { categoryId?: string; search?: string; page?: number; limit?: number } = {}
) =>
  api.get<{ data: StorefrontProduct[]; total: number; page: number; limit: number }>(`/s/${storeSlug}/products`, {
    ...PUBLIC_REQUEST,
    params: query,
  });

export const getPublicProductDetail = (storeSlug: string, productSlugOrId: string) =>
  api.get<StorefrontProduct>(
    `/s/${storeSlug}/products/${productSlugOrId}`,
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
  api.get<CheckoutField[]>(`/s/${storeSlug}/checkout-config`, PUBLIC_REQUEST);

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
    `/s/${storeSlug}/validate-discount`,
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
    paymentMethod?: PaymentMethod;
    customerCustomFields?: Record<string, unknown>;
    deliveryOptionId?: string;
    discountCode?: string;
    note?: string;
    items: { productId: string; variantId?: string; quantity: number }[];
  }
) =>
  api.post<CheckoutOrderResponse>(
    `/s/${storeSlug}/checkout`,
    payload,
    PUBLIC_REQUEST,
  );

export const getPublicDeliveryOptions = (storeSlug: string) =>
  api.get<DeliveryOption[]>(`/s/${storeSlug}/delivery-options`, PUBLIC_REQUEST);

export const getPublicOrderById = (storeSlug: string, orderId: string) =>
  api.get<PublicOrder>(`/s/${storeSlug}/orders/${orderId}`, PUBLIC_REQUEST);
