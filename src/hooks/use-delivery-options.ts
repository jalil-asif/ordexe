"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  getDeliveryOptions,
  createDeliveryOption,
  updateDeliveryOption,
  deleteDeliveryOption,
  reorderDeliveryOptions,
} from "@/services/delivery-option.service";

export const deliveryOptionsKeys = {
  all: (storeId: string) => ["delivery-options", storeId] as const,
};

export function useDeliveryOptions(storeId: string) {
  return useQuery({
    queryKey: deliveryOptionsKeys.all(storeId),
    queryFn: () => getDeliveryOptions(storeId),
    enabled: Boolean(storeId),
  });
}

export function useCreateDeliveryOption(storeId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: Parameters<typeof createDeliveryOption>[1]) =>
      createDeliveryOption(storeId, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: deliveryOptionsKeys.all(storeId) });
    },
  });
}

export function useUpdateDeliveryOption(storeId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: Parameters<typeof updateDeliveryOption>[2] }) =>
      updateDeliveryOption(storeId, id, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: deliveryOptionsKeys.all(storeId) });
    },
  });
}

export function useDeleteDeliveryOption(storeId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => deleteDeliveryOption(storeId, id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: deliveryOptionsKeys.all(storeId) });
    },
  });
}

export function useReorderDeliveryOptions(storeId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (orderedIds: string[]) => reorderDeliveryOptions(storeId, orderedIds),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: deliveryOptionsKeys.all(storeId) });
    },
  });
}
