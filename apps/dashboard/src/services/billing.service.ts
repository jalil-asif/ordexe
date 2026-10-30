import { api } from "@ordexe/shared/lib/https";
import type { StoreBilling, StoreEntitlements } from "@/types/billing";
import type { BillingCycle, SubscriptionPlanKey } from "@/types/subscription";

export interface SubscribePayload {
  planKey: SubscriptionPlanKey;
  billingCycle: BillingCycle;
}

export const getStoreBilling = (storeId: string) =>
  api.get<StoreBilling>(`/stores/${storeId}/billing/subscription`);

export const getStoreEntitlements = (storeId: string) =>
  api.get<StoreEntitlements>(`/stores/${storeId}/billing/entitlements`);

/** Moves the store onto a plan right away; no payment is taken yet. */
export const subscribeToPlan = (storeId: string, payload: SubscribePayload) =>
  api.post<StoreBilling>(`/stores/${storeId}/billing/subscription`, payload);
