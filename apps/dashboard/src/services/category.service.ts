import type { ProductCategory } from "@ordexe/shared/types/product";
import { api } from "@ordexe/shared/lib/https";

export const getCategories = (storePublicId: string) => {
  return api.get<ProductCategory[]>(`/stores/${storePublicId}/categories`);
};

export const getCategoryById = (storePublicId: string, categoryPublicId: string) => {
  return api.get<ProductCategory>(`/stores/${storePublicId}/categories/${categoryPublicId}`);
};

export interface CreateCategoryPayload {
  name: string;
  description?: string;
  /** null removes it. */
  image?: string | null;
  isActive?: boolean;
  /** Product publicIds. */
  productIds?: string[];
}

export interface UpdateCategoryPayload {
  name?: string;
  description?: string;
  /** null removes it. */
  image?: string | null;
  isActive?: boolean;
  /** Product publicIds. */
  productIds?: string[];
}

export const createCategory = (
  storePublicId: string,
  payload: CreateCategoryPayload
) => {
  return api.post<ProductCategory>(`/stores/${storePublicId}/categories`, payload);
};

export const updateCategory = (
  storePublicId: string,
  categoryPublicId: string,
  payload: UpdateCategoryPayload
) => {
  return api.patch<ProductCategory>(
    `/stores/${storePublicId}/categories/${categoryPublicId}`,
    payload
  );
};

export const deleteCategory = (storePublicId: string, categoryPublicId: string) => {
  return api.delete<void>(`/stores/${storePublicId}/categories/${categoryPublicId}`);
};
