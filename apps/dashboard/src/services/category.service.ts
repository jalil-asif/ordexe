import type { ProductCategory } from "@ordexe/shared/types/product";
import { api } from "@ordexe/shared/lib/https";

export const getCategories = (storeId: string) => {
  return api.get<ProductCategory[]>(`/stores/${storeId}/categories`);
};

export const getCategoryById = (storeId: string, categoryId: string) => {
  return api.get<ProductCategory>(`/stores/${storeId}/categories/${categoryId}`);
};

export interface CreateCategoryPayload {
  name: string;
  description?: string;
  image?: string;
  isActive?: boolean;
  productIds?: string[];
}

export interface UpdateCategoryPayload {
  name?: string;
  description?: string;
  image?: string;
  isActive?: boolean;
  productIds?: string[];
}

export const createCategory = (
  storeId: string,
  payload: CreateCategoryPayload
) => {
  return api.post<ProductCategory>(`/stores/${storeId}/categories`, payload);
};

export const updateCategory = (
  storeId: string,
  categoryId: string,
  payload: UpdateCategoryPayload
) => {
  return api.patch<ProductCategory>(
    `/stores/${storeId}/categories/${categoryId}`,
    payload
  );
};

export const deleteCategory = (storeId: string, categoryId: string) => {
  return api.delete<void>(`/stores/${storeId}/categories/${categoryId}`);
};
