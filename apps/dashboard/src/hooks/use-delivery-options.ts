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
  all: (storePublicId: string) => ["delivery-options", storePublicId] as const,
};

export function useDeliveryOptions(storePublicId: string) {
  return useQuery({
    queryKey: deliveryOptionsKeys.all(storePublicId),
    queryFn: () => getDeliveryOptions(storePublicId),
    enabled: Boolean(storePublicId),
  });
}

export function useCreateDeliveryOption(storePublicId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: Parameters<typeof createDeliveryOption>[1]) =>
      createDeliveryOption(storePublicId, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: deliveryOptionsKeys.all(storePublicId) });
    },
  });
}

export function useUpdateDeliveryOption(storePublicId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      deliveryOptionPublicId,
      payload,
    }: {
      deliveryOptionPublicId: string;
      payload: Parameters<typeof updateDeliveryOption>[2];
    }) => updateDeliveryOption(storePublicId, deliveryOptionPublicId, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: deliveryOptionsKeys.all(storePublicId) });
    },
  });
}

export function useDeleteDeliveryOption(storePublicId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (deliveryOptionPublicId: string) =>
      deleteDeliveryOption(storePublicId, deliveryOptionPublicId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: deliveryOptionsKeys.all(storePublicId) });
    },
  });
}

export function useReorderDeliveryOptions(storePublicId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (orderedIds: number[]) => reorderDeliveryOptions(storePublicId, orderedIds),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: deliveryOptionsKeys.all(storePublicId) });
    },
  });
}
