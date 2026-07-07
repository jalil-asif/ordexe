import type { ProductCategory } from "@/types/product";
import { api } from "@/lib/https";

export const getCategories = (storeId: string) => {
  return api.get<ProductCategory[]>(`/stores/${storeId}/categories`);
};

export const createCategory = (
  storeId: string,
  payload: { name: string; description?: string; image?: string; sortOrder?: number; isActive?: boolean }
) => {
  return api.post<ProductCategory>(`/stores/${storeId}/categories`, payload);
};

export const updateCategory = (
  storeId: string,
  categoryId: string,
  payload: Partial<ProductCategory>
) => {
  return api.patch<ProductCategory>(`/stores/${storeId}/categories/${categoryId}`, payload);
};

export const deleteCategory = (storeId: string, categoryId: string) => {
  return api.delete<void>(`/stores/${storeId}/categories/${categoryId}`);
};

