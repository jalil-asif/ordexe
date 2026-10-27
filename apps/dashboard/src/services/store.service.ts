import type { CreateStorePayload, Store, UpdateStorePayload } from "@ordexe/shared/types/store";
import { api } from "@ordexe/shared/lib/https";

export const createStore = (payload: CreateStorePayload) => {
  return api.post<Store>("/stores", payload);
};

export const getStores = () => {
  return api.get<Store[]>("/stores");
};

export const getStoreById = (storeId: string) => {
  return api.get<Store>(`/stores/${storeId}`);
};

export const updateStore = (storeId: string, payload: UpdateStorePayload) => {
  return api.patch<Store>(`/stores/${storeId}`, payload);
};

export const deleteStore = (storeId: string) => {
  return api.delete<void>(`/stores/${storeId}`);
};
