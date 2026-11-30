import { api } from "@ordexe/shared/lib/https";
import type { Customer, CustomersQuery } from "@ordexe/shared/types/customer";
import type { Paginated } from "@ordexe/shared/types/pagination";

export const getCustomers = async (storePublicId: string, query: CustomersQuery) => {
  const params = new URLSearchParams();
  if (query.search) params.set("search", query.search);
  if (query.isWholesale !== undefined) params.set("isWholesale", String(query.isWholesale));
  if (query.tags) params.set("tags", query.tags);
  if (query.page) params.set("page", String(query.page));
  if (query.limit) params.set("limit", String(query.limit));

  return api.get<Paginated<Customer>>(`/stores/${storePublicId}/customers?${params.toString()}`);
};

export const getCustomerById = async (storePublicId: string, customerPublicId: string) => {
  return api.get<Customer>(`/stores/${storePublicId}/customers/${customerPublicId}`);
};

export const updateCustomer = async (
  storePublicId: string,
  customerPublicId: string,
  payload: {
    name?: string;
    phone?: string;
    email?: string;
    tags?: string[];
    isWholesale?: boolean;
    notes?: string;
  }
) => {
  return api.patch(`/stores/${storePublicId}/customers/${customerPublicId}`, payload);
};

export const createCustomer = async (
  storePublicId: string,
  payload: {
    name: string;
    phone?: string;
    email?: string;
    tags?: string[];
    isWholesale?: boolean;
    notes?: string;
  }
) => {
  return api.post<Customer>(`/stores/${storePublicId}/customers`, payload);
};

export const deleteCustomer = async (storePublicId: string, customerPublicId: string) => {
  return api.delete(`/stores/${storePublicId}/customers/${customerPublicId}`);
};

export const bulkDeleteCustomers = async (storePublicId: string, customerPublicIds: string[]) => {
  await Promise.all(
    customerPublicIds.map((customerPublicId) => api.delete(`/stores/${storePublicId}/customers/${customerPublicId}`))
  );
};
