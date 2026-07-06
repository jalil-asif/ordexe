import type { Product } from "@/types/product";
import { api } from "@/lib/https";

export const getProducts = (storeId: string) => {
  return api.get<Product[]>(`/stores/${storeId}/products`);
};

export const getProductById = (storeId: string, productId: string) => {
  return api.get<Product>(`/stores/${storeId}/products/${productId}`);
};

export const createProduct = (storeId: string, payload: Partial<Product>) => {
  return api.post<Product>(`/stores/${storeId}/products`, payload);
};

export const updateProduct = (
  storeId: string,
  productId: string,
  payload: Partial<Product>
) => {
  return api.patch<Product>(`/stores/${storeId}/products/${productId}`, payload);
};

export const deleteProduct = (storeId: string, productId: string) => {
  return api.delete<void>(`/stores/${storeId}/products/${productId}`);
};
