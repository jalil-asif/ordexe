import { api } from "@ordexe/shared/lib/https";
import type { StoreBilling, StoreEntitlements } from "@/types/billing";
import type { BillingCycle, SubscriptionPlanKey } from "@/types/subscription";

export interface SubscribePayload {
  planKey: SubscriptionPlanKey;
  billingCycle: BillingCycle;
}

export const getStoreBilling = (storePublicId: string) =>
  api.get<StoreBilling>(`/stores/${storePublicId}/billing/subscription`);

export const getStoreEntitlements = (storePublicId: string) =>
  api.get<StoreEntitlements>(`/stores/${storePublicId}/billing/entitlements`);

/** Moves the store onto a plan right away; no payment is taken yet. */
export const subscribeToPlan = (storePublicId: string, payload: SubscribePayload) =>
  api.post<StoreBilling>(`/stores/${storePublicId}/billing/subscription`, payload);
