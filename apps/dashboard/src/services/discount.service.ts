import type {
  Discount,
  CreateDiscountPayload,
  DiscountsQuery,
  UpdateDiscountPayload,
} from "@/types/discount";
import type { Paginated } from "@ordexe/shared/types/pagination";
import { api } from "@ordexe/shared/lib/https";

export const getDiscounts = (storePublicId: string, query: DiscountsQuery) => {
  return api.get<Paginated<Discount>>(`/stores/${storePublicId}/discounts`, { params: query });
};

export const getDiscountById = (storePublicId: string, discountPublicId: string) => {
  return api.get<Discount>(`/stores/${storePublicId}/discounts/${discountPublicId}`);
};

export const createDiscount = (storePublicId: string, payload: CreateDiscountPayload) => {
  return api.post<Discount>(`/stores/${storePublicId}/discounts`, payload);
};

export const updateDiscount = (
  storePublicId: string,
  discountPublicId: string,
  payload: UpdateDiscountPayload
) => {
  return api.patch<Discount>(`/stores/${storePublicId}/discounts/${discountPublicId}`, payload);
};

export const deleteDiscount = (storePublicId: string, discountPublicId: string) => {
  return api.delete<void>(`/stores/${storePublicId}/discounts/${discountPublicId}`);
};

export const generateDiscountCode = (storePublicId: string) => {
  return api.post<{ code: string }>(`/stores/${storePublicId}/discounts/generate-code`, {});
};
