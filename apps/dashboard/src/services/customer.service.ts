import { api } from "@ordexe/shared/lib/https";
import type { Customer, CustomersQuery, PaginatedCustomersResponse } from "@ordexe/shared/types/customer";

export const getCustomers = async (storePublicId: string, query: CustomersQuery) => {
  const params = new URLSearchParams();
  if (query.search) params.set("search", query.search);
  if (query.isWholesale !== undefined) params.set("isWholesale", String(query.isWholesale));
  if (query.page) params.set("page", String(query.page));
  if (query.limit) params.set("limit", String(query.limit));

  const response = await api.get<PaginatedCustomersResponse>(
    `/stores/${storePublicId}/customers?${params.toString()}`
  );
  return {
    customers: response.data,
    meta: {
      total: response.total,
      page: response.page,
      limit: response.limit,
      totalPages: Math.ceil(response.total / response.limit),
    },
  };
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
  return api.patch<Customer>(`/stores/${storePublicId}/customers/${customerPublicId}`, payload);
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
