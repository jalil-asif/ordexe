import type { CreateStorePayload, Store, UpdateStorePayload } from "@ordexe/shared/types/store";
import { api } from "@ordexe/shared/lib/https";
import type { StoreDeletion } from "@/types/billing";
import type { User } from "@/types/user";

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

/** When the store would be (or is to be) deleted, and the credit lost with it. */
export const getStoreDeletion = (storePublicId: string) => {
  return api.get<StoreDeletion>(`/stores/${storePublicId}/deletion`);
};

/** Schedules the deletion; owner only. */
export const scheduleStoreDeletion = (storePublicId: string) => {
  return api.post<StoreDeletion>(`/stores/${storePublicId}/deletion`);
};

export const undoStoreDeletion = (storePublicId: string) => {
  return api.delete<StoreDeletion>(`/stores/${storePublicId}/deletion`);
};

/** Keeps this store live, pausing the owner's others in its place; owner only. Answers the signed-in user. */
export const makeStoreLive = (storePublicId: string) => {
  return api.post<User>(`/stores/${storePublicId}/make-live`);
};
