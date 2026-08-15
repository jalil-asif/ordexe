import type { Merchant, UpdateUserPayload } from "@/types/user";
import { api } from "@/lib/https";

export const getMerchant = () => {
  return api.get<Merchant>("/users/me");
};

export const updateMerchant = (payload: UpdateUserPayload) => {
  return api.patch<Merchant>("/users/me", payload);
};
