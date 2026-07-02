import type { CreateStorePayload, Store } from "@/types/store";
import { api } from "@/lib/https";

export const createStore = (payload: CreateStorePayload) => {
  return api.post<Store>("/stores", payload);
};

export const getStores = () => {
  return api.get<Store[]>("/stores");
};

export const getStoreById = (storeId: string) => {
  return api.get<Store>(`/stores/${storeId}`);
};
