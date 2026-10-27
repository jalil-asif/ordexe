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
