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

export const getDeliveryOptions = (storePublicId: string) =>
  api.get<DeliveryOption[]>(`/stores/${storePublicId}/delivery-options`);

export const createDeliveryOption = (storePublicId: string, payload: CreateDeliveryOptionPayload) =>
  api.post<DeliveryOption>(`/stores/${storePublicId}/delivery-options`, payload);

export const updateDeliveryOption = (storePublicId: string, deliveryOptionPublicId: string, payload: UpdateDeliveryOptionPayload) =>
  api.patch<DeliveryOption>(`/stores/${storePublicId}/delivery-options/${deliveryOptionPublicId}`, payload);

export const deleteDeliveryOption = (storePublicId: string, deliveryOptionPublicId: string) =>
  api.delete<void>(`/stores/${storePublicId}/delivery-options/${deliveryOptionPublicId}`);

/** `orderedIds`: the options' publicIds, first to last. */
export const reorderDeliveryOptions = (storePublicId: string, orderedIds: string[]) =>
  api.put<DeliveryOption[]>(`/stores/${storePublicId}/delivery-options/reorder`, {
    items: orderedIds.map((id, index) => ({ id, sortOrder: index })),
  });
