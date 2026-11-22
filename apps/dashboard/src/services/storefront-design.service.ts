import { api } from "@ordexe/shared/lib/https";
import type {
  StorefrontSection,
  StorefrontSectionType,
  StorefrontSectionLayout,
  StorefrontSectionConfig,
  CheckoutField,
  StoreAppearance,
  StoreMenu,
} from "@ordexe/shared/types/storefront";

// ── Sections APIs ──
export const getStorefrontSections = (storePublicId: string) =>
  api.get<StorefrontSection[]>(`/stores/${storePublicId}/design/sections`);

export interface CreateSectionPayload {
  type?: StorefrontSectionType;
  title?: string | null;
  /** The category's publicId. */
  categoryId?: string | null;
  layout?: StorefrontSectionLayout;
  config?: StorefrontSectionConfig;
  /** An image or countdown section's image URL; "" removes it. */
  image?: string | null;
  featureProducts?: boolean;
  isVisible?: boolean;
  sortOrder?: number;
}

export interface UpdateSectionPayload {
  title?: string | null;
  /** The category's publicId. */
  categoryId?: string | null;
  layout?: StorefrontSectionLayout;
  config?: StorefrontSectionConfig;
  /** An image or countdown section's image URL; "" removes it. */
  image?: string | null;
  featureProducts?: boolean;
  isVisible?: boolean;
  sortOrder?: number;
}

export const createStorefrontSection = (
  storePublicId: string,
  payload: CreateSectionPayload
) => api.post<StorefrontSection>(`/stores/${storePublicId}/design/sections`, payload);

export const updateStorefrontSection = (
  storePublicId: string,
  sectionPublicId: string,
  payload: UpdateSectionPayload
) => api.patch<StorefrontSection>(`/stores/${storePublicId}/design/sections/${sectionPublicId}`, payload);


export const deleteStorefrontSection = (storePublicId: string, sectionPublicId: string) =>
  api.delete<void>(`/stores/${storePublicId}/design/sections/${sectionPublicId}`);

export const reorderStorefrontSections = (storePublicId: string, orderedIds: string[]) =>
  api.put<StorefrontSection[]>(`/stores/${storePublicId}/design/sections/reorder`, {
    items: orderedIds.map((id, index) => ({ id, sortOrder: index })),
  });

// ── Checkout Fields APIs ──
export const getCheckoutFields = (storePublicId: string) =>
  api.get<CheckoutField[]>(`/stores/${storePublicId}/design/checkout-fields`);

export const seedCheckoutFields = (storePublicId: string) =>
  api.patch<CheckoutField[]>(`/stores/${storePublicId}/design/checkout-fields/seed`);

export const updateCheckoutField = (
  storePublicId: string,
  fieldPublicId: string,
  payload: Partial<CheckoutField>
) => api.patch<CheckoutField>(`/stores/${storePublicId}/design/checkout-fields/${fieldPublicId}`, payload);

// ── Appearance APIs ──
export const getAppearance = (storePublicId: string) =>
  api.get<StoreAppearance>(`/stores/${storePublicId}/design/appearance`);

export const updateAppearance = (storePublicId: string, payload: Partial<StoreAppearance>) =>
  api.patch<StoreAppearance>(`/stores/${storePublicId}/design/appearance`, payload);

// ── Menus APIs ──
export const getStoreMenus = (storePublicId: string) =>
  api.get<StoreMenu[]>(`/stores/${storePublicId}/design/menus`);

export const createStoreMenu = (storePublicId: string, payload: { label: string; link: string }) =>
  api.post<StoreMenu>(`/stores/${storePublicId}/design/menus`, payload);

export const updateStoreMenu = (
  storePublicId: string,
  menuPublicId: string,
  payload: { label?: string; link?: string }
) => api.patch<StoreMenu>(`/stores/${storePublicId}/design/menus/${menuPublicId}`, payload);

export const deleteStoreMenu = (storePublicId: string, menuPublicId: string) =>
  api.delete<void>(`/stores/${storePublicId}/design/menus/${menuPublicId}`);

export const reorderStoreMenus = (storePublicId: string, orderedIds: string[]) =>
  api.put<StoreMenu[]>(`/stores/${storePublicId}/design/menus/reorder`, {
    items: orderedIds.map((id, index) => ({ id, sortOrder: index })),
  });
