import { api } from "@ordexe/shared/lib/https";
import type { DeliveryOption, DeliveryOptionType } from "@ordexe/shared/types/storefront";

export interface CreateDeliveryOptionPayload {
  name: string;
  type: DeliveryOptionType;
  price: number;
  instructions?: string;
}

export interface UpdateDeliveryOptionPayload {
  name?: string;
  type?: DeliveryOptionType;
  price?: number;
  instructions?: string;
  isActive?: boolean;
}

export const getDeliveryOptions = (storeId: string) =>
  api.get<DeliveryOption[]>(`/stores/${storeId}/delivery-options`);

export const createDeliveryOption = (storeId: string, payload: CreateDeliveryOptionPayload) =>
  api.post<DeliveryOption>(`/stores/${storeId}/delivery-options`, payload);

export const updateDeliveryOption = (storeId: string, id: string, payload: UpdateDeliveryOptionPayload) =>
  api.patch<DeliveryOption>(`/stores/${storeId}/delivery-options/${id}`, payload);

export const deleteDeliveryOption = (storeId: string, id: string) =>
  api.delete<{ success: boolean; message: string }>(`/stores/${storeId}/delivery-options/${id}`);

export const reorderDeliveryOptions = (storeId: string, orderedIds: string[]) =>
  api.put<DeliveryOption[]>(`/stores/${storeId}/delivery-options/reorder`, {
    items: orderedIds.map((id, index) => ({ id, sortOrder: index })),
  });
