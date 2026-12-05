import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  getOrders,
  getOrderById,
  updateAdminOrder,
  updateOrderStatus,
  updateOrderNote,
  createAdminOrder,
  deleteOrder,
  bulkDeleteOrders,
} from "@/services/order.service";
import type { OrdersQuery, OrderStatus, AdminOrderPayload } from "@ordexe/shared/types/order";
import { toastMutationError } from "@/lib/mutation-errors";
import { billingKeys } from "./use-billing";
import { usePlanLimitHandler } from "./use-plan-limit-handler";

export const ordersKeys = {
  all: (storePublicId: string) => ["orders", storePublicId] as const,
  list: (storePublicId: string, query: OrdersQuery) =>
    ["orders", storePublicId, query] as const,
  detail: (storePublicId: string, orderPublicId: string) =>
    ["order", storePublicId, orderPublicId] as const,
};

export function useOrders(storePublicId: string, query: OrdersQuery) {
  return useQuery({
    queryKey: ordersKeys.list(storePublicId, query),
    queryFn: () => getOrders(storePublicId, query),
    enabled: Boolean(storePublicId),
  });
}

export function useOrder(storePublicId: string, orderPublicId: string) {
  return useQuery({
    queryKey: ordersKeys.detail(storePublicId, orderPublicId),
    queryFn: () => getOrderById(storePublicId, orderPublicId),
    enabled: Boolean(storePublicId) && Boolean(orderPublicId),
  });
}

export function useUpdateAdminOrder(storePublicId: string, orderPublicId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: AdminOrderPayload) => updateAdminOrder(storePublicId, orderPublicId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ordersKeys.all(storePublicId) });
      queryClient.invalidateQueries({
        queryKey: ordersKeys.detail(storePublicId, orderPublicId),
      });
    },
  });
}

export function useUpdateOrderStatus(storePublicId: string, orderPublicId: string) {
  const queryClient = useQueryClient();
  // A locked order refuses a status change: the upgrade dialog opens instead.
  const handlePlanLimit = usePlanLimitHandler(storePublicId);
  return useMutation({
    mutationFn: (status: OrderStatus) =>
      updateOrderStatus(storePublicId, orderPublicId, status),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ordersKeys.all(storePublicId) });
      queryClient.invalidateQueries({
        queryKey: ordersKeys.detail(storePublicId, orderPublicId),
      });
      queryClient.invalidateQueries({ queryKey: billingKeys.entitlements(storePublicId) });
    },
    onError: (error) => {
      if (!handlePlanLimit(error)) toastMutationError(error);
    },
  });
}

export function useUpdateOrderNote(storePublicId: string, orderPublicId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (note: string) => updateOrderNote(storePublicId, orderPublicId, note),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ordersKeys.all(storePublicId) });
      queryClient.invalidateQueries({
        queryKey: ordersKeys.detail(storePublicId, orderPublicId),
      });
    },
    onError: toastMutationError,
  });
}

export function useCreateAdminOrder(storePublicId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: AdminOrderPayload) => createAdminOrder(storePublicId, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ordersKeys.all(storePublicId) });
      // One more of the month's orders used, maybe one more locked.
      queryClient.invalidateQueries({ queryKey: billingKeys.entitlements(storePublicId) });
    },
  });
}

export function useDeleteOrder(storePublicId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (orderPublicId: string) => deleteOrder(storePublicId, orderPublicId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ordersKeys.all(storePublicId) });
    },
    onError: toastMutationError,
  });
}

export function useBulkDeleteOrders(storePublicId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (orderPublicIds: string[]) => bulkDeleteOrders(storePublicId, orderPublicIds),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ordersKeys.all(storePublicId) });
    },
    onError: toastMutationError,
  });
}
