import { useCallback } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  cancelPlan,
  checkout,
  getBillingDetails,
  getCancellation,
  getInvoice,
  getInvoiceByLink,
  getInvoices,
  getMoveToBasic,
  getPayment,
  getQuote,
  getStoreBilling,
  getStoreEntitlements,
  getWallet,
  keepPlan,
  moveToBasic,
  payInvoice,
  payInvoiceByLink,
  saveBillingDetails,
  type PlanChoicePayload,
} from "@/services/billing.service";
import { planAllows } from "@/lib/subscription";
import type { BillingDetails, PayResult } from "@/types/billing";
import type { SubscriptionFeatureKey } from "@/types/subscription";
import { useAuth } from "./use-auth";

export const billingKeys = {
  all: (storePublicId: string) => ["billing", "store", storePublicId] as const,
  overview: (storePublicId: string) =>
    ["billing", "store", storePublicId, "overview"] as const,
  entitlements: (storePublicId: string) =>
    ["billing", "store", storePublicId, "entitlements"] as const,
  quote: (storePublicId: string, choice: PlanChoicePayload | null) =>
    ["billing", "store", storePublicId, "quote", choice] as const,
  invoices: (storePublicId: string, page: number) =>
    ["billing", "store", storePublicId, "invoices", page] as const,
  invoice: (storePublicId: string, invoicePublicId: string) =>
    ["billing", "store", storePublicId, "invoice", invoicePublicId] as const,
  payment: (storePublicId: string, paymentPublicId: string) =>
    ["billing", "store", storePublicId, "payment", paymentPublicId] as const,
  wallet: (storePublicId: string, page: number) =>
    ["billing", "store", storePublicId, "wallet", page] as const,
  details: (storePublicId: string) =>
    ["billing", "store", storePublicId, "details"] as const,
  cancellation: (storePublicId: string) =>
    ["billing", "store", storePublicId, "cancellation"] as const,
  moveToBasic: (storePublicId: string) =>
    ["billing", "store", storePublicId, "move-to-basic"] as const,
  link: (invoicePublicId: string) => ["billing", "link", invoicePublicId] as const,
};

/** How often a page waiting on a payment asks again; the API checks EPS at most every 30 seconds. */
const PAYMENT_POLL_MS = 5000;

export function useStoreBilling(storePublicId: string | undefined) {
  return useQuery({
    queryKey: billingKeys.overview(storePublicId ?? ""),
    queryFn: () => getStoreBilling(storePublicId as string),
    enabled: Boolean(storePublicId),
    staleTime: 60 * 1000,
    retry: 1,
  });
}

/** Previews of an action, which no longer apply once it is done. */
const PREVIEWS: readonly unknown[] = ["quote", "cancellation", "move-to-basic"];

/**
 * Call after a payment or plan change. A plan change touches more than
 * billing (team, paused stores, domains), so every query is marked stale.
 * Billing previews are skipped: re-asking right after the change only gets
 * "already done".
 */
export function useRefreshBilling() {
  const queryClient = useQueryClient();
  return useCallback(
    () =>
      queryClient.invalidateQueries({
        predicate: ({ queryKey }) =>
          !(queryKey[0] === "billing" && PREVIEWS.includes(queryKey[3])),
      }),
    [queryClient],
  );
}

/** What moving to `choice` would cost now; none while `choice` is null. */
export function useQuote(storePublicId: string, choice: PlanChoicePayload | null) {
  return useQuery({
    queryKey: billingKeys.quote(storePublicId, choice),
    queryFn: () => getQuote(storePublicId, choice as PlanChoicePayload),
    enabled: choice !== null,
    staleTime: 0,
    retry: false,
  });
}

/** Opens EPS's page in this tab when the payment needs it. */
function followPayment(result: PayResult) {
  if (result.status === "redirect") window.location.assign(result.redirectUrl);
  return result;
}

/** Checkout, then payment: issues the invoice and pays it unless the wallet already did. */
export function useBuyPlan(storePublicId: string) {
  const refresh = useRefreshBilling();
  return useMutation({
    mutationFn: async (choice: PlanChoicePayload): Promise<PayResult> => {
      const invoice = await checkout(storePublicId, choice);
      if (invoice.status === "paid") return { status: "paid", invoice };
      return followPayment(await payInvoice(storePublicId, invoice.publicId));
    },
    // Even a failed payment start leaves the new invoice open. A redirect
    // leaves the page, so there is nothing to refresh.
    onSettled: (result) => {
      if (result?.status !== "redirect") void refresh();
    },
  });
}

export function usePayInvoice(storePublicId: string) {
  const refresh = useRefreshBilling();
  return useMutation({
    mutationFn: async (invoicePublicId: string) =>
      followPayment(await payInvoice(storePublicId, invoicePublicId)),
    // A refused payment can mean the invoice lapsed and was voided just now.
    onSettled: (result) => {
      if (result?.status !== "redirect") void refresh();
    },
  });
}

export function useInvoices(storePublicId: string, page: number) {
  return useQuery({
    queryKey: billingKeys.invoices(storePublicId, page),
    queryFn: () => getInvoices(storePublicId, page),
  });
}

export function useInvoice(storePublicId: string, invoicePublicId: string) {
  return useQuery({
    queryKey: billingKeys.invoice(storePublicId, invoicePublicId),
    queryFn: () => getInvoice(storePublicId, invoicePublicId),
  });
}

/** A payment the payer just came back from EPS with; asked again while pending. */
export function usePayment(storePublicId: string, paymentPublicId: string | null) {
  return useQuery({
    queryKey: billingKeys.payment(storePublicId, paymentPublicId ?? ""),
    queryFn: () => getPayment(storePublicId, paymentPublicId as string),
    enabled: Boolean(paymentPublicId),
    refetchInterval: (query) =>
      query.state.data?.status === "pending" ? PAYMENT_POLL_MS : false,
  });
}

export function useWallet(storePublicId: string, page: number) {
  return useQuery({
    queryKey: billingKeys.wallet(storePublicId, page),
    queryFn: () => getWallet(storePublicId, page),
  });
}

export function useBillingDetails(storePublicId: string) {
  return useQuery({
    queryKey: billingKeys.details(storePublicId),
    queryFn: () => getBillingDetails(storePublicId),
  });
}

export function useSaveBillingDetails(storePublicId: string) {
  const refresh = useRefreshBilling();
  return useMutation({
    mutationFn: (details: BillingDetails) => saveBillingDetails(storePublicId, details),
    onSuccess: () => refresh(),
  });
}

/** When the plan would end if cancelled now: the end of what was paid. */
export function useCancellation(storePublicId: string, enabled: boolean) {
  return useQuery({
    queryKey: billingKeys.cancellation(storePublicId),
    queryFn: () => getCancellation(storePublicId),
    enabled,
    staleTime: 0,
    retry: false,
  });
}

export function useCancelPlan(storePublicId: string) {
  const refresh = useRefreshBilling();
  return useMutation({
    mutationFn: () => cancelPlan(storePublicId),
    onSuccess: () => refresh(),
  });
}

/** The wallet credit moving to Basic now would give. */
export function useMoveToBasicPreview(storePublicId: string, enabled: boolean) {
  return useQuery({
    queryKey: billingKeys.moveToBasic(storePublicId),
    queryFn: () => getMoveToBasic(storePublicId),
    enabled,
    staleTime: 0,
    retry: false,
  });
}

export function useMoveToBasic(storePublicId: string) {
  const refresh = useRefreshBilling();
  return useMutation({
    mutationFn: () => moveToBasic(storePublicId),
    onSuccess: () => refresh(),
  });
}

/** "Keep my plan". */
export function useKeepPlan(storePublicId: string) {
  const refresh = useRefreshBilling();
  return useMutation({
    mutationFn: () => keepPlan(storePublicId),
    onSuccess: () => refresh(),
  });
}

/** Plan features of a store, and when its plan ends; readable by every member. */
export function useStoreEntitlements(storePublicId: string | undefined) {
  return useQuery({
    queryKey: billingKeys.entitlements(storePublicId ?? ""),
    queryFn: () => getStoreEntitlements(storePublicId as string),
    enabled: Boolean(storePublicId),
    staleTime: 5 * 60 * 1000,
  });
}

/**
 * Whether the store's plan lets it use a toggle feature, from the plan sent
 * with the signed-in user (no request of its own). A feature that is
 * switched off restricts nothing. `undefined` while the user loads, so
 * callers can avoid flashing a locked state. The API still enforces it.
 */
export function useFeatureEnabled(
  storePublicId: string | undefined,
  feature: SubscriptionFeatureKey,
): boolean | undefined {
  const { user } = useAuth();
  if (!user) return undefined;
  const plan = user.stores.find((store) => store.publicId === storePublicId)?.plan;
  return plan ? planAllows(plan.features, feature) : false;
}

/**
 * A counted feature's limit from the signed-in user's store plan: a number,
 * `null` when unlimited, `undefined` while that loads.
 */
export function useFeatureLimit(
  storePublicId: string | undefined,
  feature: SubscriptionFeatureKey,
): number | null | undefined {
  const { user } = useAuth();
  if (!user) return undefined;
  const config = user.stores.find((store) => store.publicId === storePublicId)?.plan
    ?.features[feature];
  // No `limit`: the plan has none.
  if (config?.limit === undefined) return null;
  return config.limit;
}

/**
 * The plan's monthly orders from the store's usage: `full` once they're used
 * up, when the API refuses new ones from the storefront and the dashboard.
 * `undefined` while loading, and on plans without a limit.
 */
export function useOrderLimit(storePublicId: string | undefined) {
  const { data } = useStoreEntitlements(storePublicId);
  const orders = data?.usage["max-orders"];
  if (!orders || orders.limit === null) return undefined;
  return {
    current: orders.current,
    limit: orders.limit,
    resetsOn: orders.periodEnd,
    full: orders.current >= orders.limit,
    /** Shoppers turned away since, and what their bags were worth. */
    missed: data?.missedOrders ?? null,
  };
}

/* Public: an invoice opened from its emailed link, without signing in. */

/**
 * Asked again while `paymentPublicId`, the payment the payer came back from
 * EPS with, is pending. An older abandoned one is not waited on.
 */
export function useInvoiceByLink(
  invoicePublicId: string,
  token: string,
  paymentPublicId: string | null,
) {
  return useQuery({
    queryKey: billingKeys.link(invoicePublicId),
    queryFn: () => getInvoiceByLink(invoicePublicId, token),
    enabled: Boolean(token),
    retry: false,
    refetchInterval: (query) => {
      const payment = query.state.data?.payments.find((p) => p.publicId === paymentPublicId);
      return payment?.status === "pending" ? PAYMENT_POLL_MS : false;
    },
  });
}

export function usePayInvoiceByLink(invoicePublicId: string, token: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async () =>
      followPayment(await payInvoiceByLink(invoicePublicId, token)),
    // A refused payment can mean the invoice lapsed and was voided just now.
    onSettled: (result) => {
      if (result?.status !== "redirect") {
        void queryClient.invalidateQueries({ queryKey: billingKeys.link(invoicePublicId) });
      }
    },
  });
}
