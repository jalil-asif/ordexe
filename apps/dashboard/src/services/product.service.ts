import type { Product, ProductsQuery } from "@ordexe/shared/types/product";
import type { Paginated } from "@ordexe/shared/types/pagination";
import { api } from "@ordexe/shared/lib/https";

export const getProducts = (storePublicId: string, query?: ProductsQuery) => {
  const params = new URLSearchParams();
  if (query) {
    Object.entries(query).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== "") {
        params.append(key, String(value));
      }
    });
  }
  const queryString = params.toString();
  const url = `/stores/${storePublicId}/products${
    queryString ? `?${queryString}` : ""
  }`;
  return api.get<Paginated<Product>>(url);
};

export const getProductById = (storePublicId: string, productPublicId: string) => {
  return api.get<Product>(`/stores/${storePublicId}/products/${productPublicId}`);
};

export const createProduct = (storePublicId: string, payload: Partial<Product>) => {
  return api.post<Product>(`/stores/${storePublicId}/products`, payload);
};

export const updateProduct = (
  storePublicId: string,
  productPublicId: string,
  payload: Partial<Product>
) => {
  return api.patch<Product>(`/stores/${storePublicId}/products/${productPublicId}`, payload);
};

export const deleteProduct = (storePublicId: string, productPublicId: string) => {
  return api.delete<void>(`/stores/${storePublicId}/products/${productPublicId}`);
};
