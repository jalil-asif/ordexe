import { api } from "@ordexe/shared/lib/https";
import type { StoreBilling, StoreEntitlements } from "@/types/billing";

export const getStoreBilling = (storeId: string) =>
  api.get<StoreBilling>(`/stores/${storeId}/billing/subscription`);

export const getStoreEntitlements = (storeId: string) =>
  api.get<StoreEntitlements>(`/stores/${storeId}/billing/entitlements`);
