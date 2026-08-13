import type { Merchant, UpdateMerchantPayload } from "@/types/user";
import { api } from "@/lib/https";

export const getMerchant = () => {
  return api.get<Merchant>("/auth/user");
};

export const updateMerchant = (payload: UpdateMerchantPayload) => {
  return api.patch<Merchant>("/merchants/me", payload);
};
