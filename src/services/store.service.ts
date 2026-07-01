import type { CreateStorePayload, Store } from "@/types/store";
import { api } from "@/lib/https";

export const createStore = (payload: CreateStorePayload) => {
  return api.post<Store>("/stores", payload);
};
