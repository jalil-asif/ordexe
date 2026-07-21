import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/https';
import type { Order, OrdersQuery, PaginatedOrdersResponse, OrderStatus, PaymentStatus } from '@/types/order';

export const ordersKeys = {
  all: (storeId: string) => ['orders', storeId] as const,
  list: (storeId: string, query: OrdersQuery) => ['orders', storeId, query] as const,
  detail: (storeId: string, id: string) => ['order', storeId, id] as const,
};

export function useOrders(storeId: string, query: OrdersQuery) {
  return useQuery({
    queryKey: ordersKeys.list(storeId, query),
    queryFn: async () => {
      const params = new URLSearchParams();
      if (query.search) params.set('search', query.search);
      if (query.status) params.set('status', query.status);
      if (query.paymentStatus) params.set('paymentStatus', query.paymentStatus);
      if (query.page) params.set('page', String(query.page));
      if (query.limit) params.set('limit', String(query.limit));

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
    },
    enabled: Boolean(storeId),
  });
}

export function useOrder(storeId: string, orderId: string) {
  return useQuery({
    queryKey: ordersKeys.detail(storeId, orderId),
    queryFn: () => api.get<Order>(`/stores/${storeId}/orders/${orderId}`),
    enabled: Boolean(storeId) && Boolean(orderId),
  });
}

export function useUpdateOrderStatus(storeId: string, orderId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (status: OrderStatus) =>
      api.patch<Order>(`/stores/${storeId}/orders/${orderId}/status`, { status }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ordersKeys.all(storeId) });
      queryClient.invalidateQueries({ queryKey: ordersKeys.detail(storeId, orderId) });
    },
  });
}

export function useUpdatePaymentStatus(storeId: string, orderId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (paymentStatus: PaymentStatus) =>
      api.patch<Order>(`/stores/${storeId}/orders/${orderId}/payment-status`, { paymentStatus }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ordersKeys.all(storeId) });
      queryClient.invalidateQueries({ queryKey: ordersKeys.detail(storeId, orderId) });
    },
  });
}

export function useUpdateOrderNote(storeId: string, orderId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (note: string) =>
      api.patch<Order>(`/stores/${storeId}/orders/${orderId}/note`, { note }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ordersKeys.all(storeId) });
      queryClient.invalidateQueries({ queryKey: ordersKeys.detail(storeId, orderId) });
    },
  });
}

export function useCreateAdminOrder(storeId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: any) => api.post<Order>(`/stores/${storeId}/orders`, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ordersKeys.all(storeId) });
    },
  });
}

export function useDeleteOrder(storeId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (orderId: string) => api.delete(`/stores/${storeId}/orders/${orderId}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ordersKeys.all(storeId) });
    },
  });
}

export function useBulkDeleteOrders(storeId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (orderIds: string[]) => {
      await Promise.all(
        orderIds.map((id) => api.delete(`/stores/${storeId}/orders/${id}`))
      );
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ordersKeys.all(storeId) });
    },
  });
}
