import type { CreateStorePayload, Store, UpdateStorePayload } from "@ordexe/shared/types/store";
import { api } from "@ordexe/shared/lib/https";

export const createStore = (payload: CreateStorePayload) => {
  return api.post<Store>("/stores", payload);
};

export const getStores = () => {
  return api.get<Store[]>("/stores");
};

export const getStoreById = (storePublicId: string) => {
  return api.get<Store>(`/stores/${storePublicId}`);
};

export const updateStore = (storePublicId: string, payload: UpdateStorePayload) => {
  return api.patch<Store>(`/stores/${storePublicId}`, payload);
};

export const deleteStore = (storePublicId: string) => {
  return api.delete<void>(`/stores/${storePublicId}`);
};
