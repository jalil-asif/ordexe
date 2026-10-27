import type { Discount, CreateDiscountPayload, UpdateDiscountPayload } from "@/types/discount";
import { api } from "@ordexe/shared/lib/https";

export const getDiscounts = (storeId: string) => {
  return api.get<Discount[]>(`/stores/${storeId}/discounts`);
};

export const getDiscountById = (storeId: string, discountId: string) => {
  return api.get<Discount>(`/stores/${storeId}/discounts/${discountId}`);
};

export const createDiscount = (storeId: string, payload: CreateDiscountPayload) => {
  return api.post<Discount>(`/stores/${storeId}/discounts`, payload);
};

export const updateDiscount = (
  storeId: string,
  discountId: string,
  payload: UpdateDiscountPayload
) => {
  return api.patch<Discount>(`/stores/${storeId}/discounts/${discountId}`, payload);
};

export const deleteDiscount = (storeId: string, discountId: string) => {
  return api.delete<void>(`/stores/${storeId}/discounts/${discountId}`);
};

export const generateDiscountCode = (storeId: string) => {
  return api.post<{ code: string }>(`/stores/${storeId}/discounts/generate-code`, {});
};
