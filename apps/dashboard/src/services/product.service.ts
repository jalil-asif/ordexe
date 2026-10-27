import type {
  Product,
  ProductsQuery,
  PaginatedProductsResponse,
} from "@ordexe/shared/types/product";
import { api } from "@ordexe/shared/lib/https";

export const getProducts = (storeId: string, query?: ProductsQuery) => {
  const params = new URLSearchParams();
  if (query) {
    Object.entries(query).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== "") {
        params.append(key, String(value));
      }
    });
  }
  const queryString = params.toString();
  const url = `/stores/${storeId}/products${
    queryString ? `?${queryString}` : ""
  }`;
  return api.get<PaginatedProductsResponse>(url);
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
