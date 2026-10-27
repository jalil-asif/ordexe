import { api } from "@ordexe/shared/lib/https";
import type { Customer, CustomersQuery, PaginatedCustomersResponse } from "@ordexe/shared/types/customer";

export const getCustomers = async (storeId: string, query: CustomersQuery) => {
  const params = new URLSearchParams();
  if (query.search) params.set("search", query.search);
  if (query.isWholesale !== undefined) params.set("isWholesale", String(query.isWholesale));
  if (query.page) params.set("page", String(query.page));
  if (query.limit) params.set("limit", String(query.limit));

  const response = await api.get<PaginatedCustomersResponse>(
    `/stores/${storeId}/customers?${params.toString()}`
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

export const getCustomerById = async (storeId: string, customerId: string) => {
  return api.get<Customer>(`/stores/${storeId}/customers/${customerId}`);
};

export const updateCustomer = async (
  storeId: string,
  customerId: string,
  payload: {
    name?: string;
    phone?: string;
    email?: string;
    tags?: string[];
    isWholesale?: boolean;
    notes?: string;
  }
) => {
  return api.patch<Customer>(`/stores/${storeId}/customers/${customerId}`, payload);
};

export const createCustomer = async (
  storeId: string,
  payload: {
    name: string;
    phone?: string;
    email?: string;
    tags?: string[];
    isWholesale?: boolean;
    notes?: string;
  }
) => {
  return api.post<Customer>(`/stores/${storeId}/customers`, payload);
};

export const deleteCustomer = async (storeId: string, customerId: string) => {
  return api.delete(`/stores/${storeId}/customers/${customerId}`);
};

export const bulkDeleteCustomers = async (storeId: string, customerIds: string[]) => {
  await Promise.all(
    customerIds.map((id) => api.delete(`/stores/${storeId}/customers/${id}`))
  );
};
