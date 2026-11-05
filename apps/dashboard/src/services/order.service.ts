import { api } from "@ordexe/shared/lib/https";
import type { Order, OrdersQuery, PaginatedOrdersResponse, OrderStatus, AdminOrderPayload } from "@ordexe/shared/types/order";

export const getOrders = async (storePublicId: string, query: OrdersQuery) => {
  const params = new URLSearchParams();
  if (query.search) params.set("search", query.search);
  if (query.status) params.set("status", query.status);
  if (query.page) params.set("page", String(query.page));
  if (query.limit) params.set("limit", String(query.limit));

  const response = await api.get<PaginatedOrdersResponse>(
    `/stores/${storePublicId}/orders?${params.toString()}`
  );
  return {
    orders: response.data,
    meta: {
      total: response.total,
      page: response.page,
      limit: response.limit,
      totalPages: Math.ceil(response.total / response.limit),
    },
  };
};

export const getOrderById = async (storePublicId: string, orderPublicId: string) => {
  return api.get<Order>(`/stores/${storePublicId}/orders/${orderPublicId}`);
};

export const updateAdminOrder = async (storePublicId: string, orderPublicId: string, data: AdminOrderPayload) => {
  return api.put(`/stores/${storePublicId}/orders/${orderPublicId}`, data);
};

export const updateOrderStatus = async (storePublicId: string, orderPublicId: string, status: OrderStatus) => {
  return api.patch<Order>(`/stores/${storePublicId}/orders/${orderPublicId}/status`, { status });
};

export const updateOrderNote = async (storePublicId: string, orderPublicId: string, note: string) => {
  return api.patch<Order>(`/stores/${storePublicId}/orders/${orderPublicId}/note`, { note });
};

export const createAdminOrder = async (storePublicId: string, payload: AdminOrderPayload) => {
  return api.post<Order>(`/stores/${storePublicId}/orders`, payload);
};

export const deleteOrder = async (storePublicId: string, orderPublicId: string) => {
  return api.delete(`/stores/${storePublicId}/orders/${orderPublicId}`);
};

export const bulkDeleteOrders = async (storePublicId: string, orderPublicIds: string[]) => {
  await Promise.all(
    orderPublicIds.map((orderPublicId) => api.delete(`/stores/${storePublicId}/orders/${orderPublicId}`))
  );
};
