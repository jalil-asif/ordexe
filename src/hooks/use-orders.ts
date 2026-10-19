import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  getOrders,
  getOrderById,
  getPublicOrderById,
  updateAdminOrder,
  updateOrderStatus,
  updatePaymentStatus,
  updateOrderNote,
  createAdminOrder,
  deleteOrder,
  bulkDeleteOrders,
} from "@/services/order.service";
import type { OrdersQuery, OrderStatus, PaymentStatus, AdminOrderPayload } from "@/types/order";
import { toastMutationError } from "@/lib/mutation-errors";

export const ordersKeys = {
  all: (storeId: string) => ["orders", storeId] as const,
  list: (storeId: string, query: OrdersQuery) =>
    ["orders", storeId, query] as const,
  detail: (storeId: string, id: string) => ["order", storeId, id] as const,
};

export function useOrders(storeId: string, query: OrdersQuery) {
  return useQuery({
    queryKey: ordersKeys.list(storeId, query),
    queryFn: () => getOrders(storeId, query),
    enabled: Boolean(storeId),
  });
}

export function useOrder(storeId: string, orderId: string) {
  return useQuery({
    queryKey: ordersKeys.detail(storeId, orderId),
    queryFn: () => getOrderById(storeId, orderId),
    enabled: Boolean(storeId) && Boolean(orderId),
  });
}

export function usePublicOrder(storeSlug: string, orderId: string) {
  return useQuery({
    queryKey: ["public-order", storeSlug, orderId],
    queryFn: () => getPublicOrderById(storeSlug, orderId),
    enabled: Boolean(storeSlug) && Boolean(orderId),
  });
}

export function useUpdateAdminOrder(storeId: string, orderId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: AdminOrderPayload) => updateAdminOrder(storeId, orderId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ordersKeys.all(storeId) });
      queryClient.invalidateQueries({
        queryKey: ordersKeys.detail(storeId, orderId),
      });
    },
  });
}

export function useUpdateOrderStatus(storeId: string, orderId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (status: OrderStatus) =>
      updateOrderStatus(storeId, orderId, status),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ordersKeys.all(storeId) });
      queryClient.invalidateQueries({
        queryKey: ordersKeys.detail(storeId, orderId),
      });
    },
    onError: toastMutationError,
  });
}

export function useUpdatePaymentStatus(storeId: string, orderId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (paymentStatus: PaymentStatus) =>
      updatePaymentStatus(storeId, orderId, paymentStatus),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ordersKeys.all(storeId) });
      queryClient.invalidateQueries({
        queryKey: ordersKeys.detail(storeId, orderId),
      });
    },
    onError: toastMutationError,
  });
}

export function useUpdateOrderNote(storeId: string, orderId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (note: string) => updateOrderNote(storeId, orderId, note),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ordersKeys.all(storeId) });
      queryClient.invalidateQueries({
        queryKey: ordersKeys.detail(storeId, orderId),
      });
    },
    onError: toastMutationError,
  });
}

export function useCreateAdminOrder(storeId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: AdminOrderPayload) => createAdminOrder(storeId, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ordersKeys.all(storeId) });
    },
  });
}

export function useDeleteOrder(storeId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (orderId: string) => deleteOrder(storeId, orderId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ordersKeys.all(storeId) });
    },
    onError: toastMutationError,
  });
}

export function useBulkDeleteOrders(storeId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (orderIds: string[]) => bulkDeleteOrders(storeId, orderIds),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ordersKeys.all(storeId) });
    },
    onError: toastMutationError,
  });
}
