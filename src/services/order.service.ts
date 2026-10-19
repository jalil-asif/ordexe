import { api } from "@/lib/https";
import { PUBLIC_REQUEST } from "@/services/storefront.service";
import type { Order, PublicOrder, OrdersQuery, PaginatedOrdersResponse, OrderStatus, PaymentStatus, AdminOrderPayload } from "@/types/order";

export const getOrders = async (storeId: string, query: OrdersQuery) => {
  const params = new URLSearchParams();
  if (query.search) params.set("search", query.search);
  if (query.status) params.set("status", query.status);
  if (query.paymentStatus) params.set("paymentStatus", query.paymentStatus);
  if (query.page) params.set("page", String(query.page));
  if (query.limit) params.set("limit", String(query.limit));

  const response = await api.get<PaginatedOrdersResponse>(
    `/stores/${storeId}/orders?${params.toString()}`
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

export const getOrderById = async (storeId: string, orderId: string) => {
  return api.get<Order>(`/stores/${storeId}/orders/${orderId}`);
};

export const getPublicOrderById = async (storeSlug: string, orderId: string) => {
  return api.get<PublicOrder>(`/s/${storeSlug}/orders/${orderId}`, PUBLIC_REQUEST);
};

export const updateAdminOrder = async (storeId: string, orderId: string, data: AdminOrderPayload) => {
  return api.put(`/stores/${storeId}/orders/${orderId}`, data);
};

export const updateOrderStatus = async (storeId: string, orderId: string, status: OrderStatus) => {
  return api.patch<Order>(`/stores/${storeId}/orders/${orderId}/status`, { status });
};

export const updatePaymentStatus = async (storeId: string, orderId: string, paymentStatus: PaymentStatus) => {
  return api.patch<Order>(`/stores/${storeId}/orders/${orderId}/payment-status`, { paymentStatus });
};

export const updateOrderNote = async (storeId: string, orderId: string, note: string) => {
  return api.patch<Order>(`/stores/${storeId}/orders/${orderId}/note`, { note });
};

export const createAdminOrder = async (storeId: string, payload: AdminOrderPayload) => {
  return api.post<Order>(`/stores/${storeId}/orders`, payload);
};

export const deleteOrder = async (storeId: string, orderId: string) => {
  return api.delete(`/stores/${storeId}/orders/${orderId}`);
};

export const bulkDeleteOrders = async (storeId: string, orderIds: string[]) => {
  await Promise.all(
    orderIds.map((id) => api.delete(`/stores/${storeId}/orders/${id}`))
  );
};
