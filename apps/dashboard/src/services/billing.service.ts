import { api } from "@ordexe/shared/lib/https";
import type {
  BillingDetails,
  BillingDetailsResponse,
  CancellationPreview,
  Invoice,
  InvoiceView,
  MoveToBasicPreview,
  PayResult,
  Quote,
  StoreBilling,
  StoreEntitlements,
  StorePayment,
  StoreWallet,
} from "@/types/billing";
import type {
  BillingCycle,
  SubscriptionFeature,
  SubscriptionFeatureConfig,
  SubscriptionFeatureKey,
  SubscriptionPlanKey,
} from "@/types/subscription";
import type { Paginated } from "@ordexe/shared/types/pagination";

export interface PlanChoicePayload {
  planKey: SubscriptionPlanKey;
  billingCycle: BillingCycle;
  /** A promo code the store typed. */
  code?: string;
}

const billing = (storePublicId: string) => `/stores/${storePublicId}/billing`;

/** A plan as `GET /billing/plans` sends it: prices are decimal strings. */
export interface ApiPlan {
  key: SubscriptionPlanKey;
  name: string;
  description: string | null;
  isPopular: boolean;
  prices: { billingCycle: BillingCycle; unitPrice: string | null }[];
  features: Record<SubscriptionFeatureKey, SubscriptionFeatureConfig>;
}

/** The public plan catalog, with the prices and limits the API enforces. */
export const getPlans = () =>
  api
    .get<{ data: { plans: ApiPlan[]; features: SubscriptionFeature[] } }>(
      "/billing/plans",
    )
    .then(({ data }) => data);

export const getStoreBilling = (storePublicId: string) =>
  api.get<StoreBilling>(`${billing(storePublicId)}/subscription`);

export const getStoreEntitlements = (storePublicId: string) =>
  api.get<StoreEntitlements>(`${billing(storePublicId)}/entitlements`);

/** What moving to a plan would cost now; saves nothing. */
export const getQuote = (storePublicId: string, payload: PlanChoicePayload) =>
  api.post<Quote>(`${billing(storePublicId)}/quote`, payload);

/** Issues the invoice; it comes back paid when the wallet covers it. */
export const checkout = (storePublicId: string, payload: PlanChoicePayload) =>
  api.post<InvoiceView>(`${billing(storePublicId)}/invoices`, {
    ...payload,
    acceptTerms: true,
  });

export const payInvoice = (storePublicId: string, invoicePublicId: string) =>
  api.post<PayResult>(`${billing(storePublicId)}/invoices/${invoicePublicId}/pay`, {
    acceptTerms: true,
  });

export const getInvoices = (storePublicId: string, page: number) =>
  api.get<Paginated<Invoice>>(`${billing(storePublicId)}/invoices`, {
    params: { page, limit: 10 },
  });

export const getInvoice = (storePublicId: string, invoicePublicId: string) =>
  api.get<InvoiceView>(
    `${billing(storePublicId)}/invoices/${encodeURIComponent(invoicePublicId)}`,
  );

/** A pending payment is checked with EPS first, at most every 30 seconds. */
export const getPayment = (storePublicId: string, paymentPublicId: string) =>
  api.get<StorePayment>(
    `${billing(storePublicId)}/payments/${encodeURIComponent(paymentPublicId)}`,
  );

export const getWallet = (storePublicId: string, page: number) =>
  api.get<StoreWallet>(`${billing(storePublicId)}/wallet`, {
    params: { page, limit: 10 },
  });

export const getBillingDetails = (storePublicId: string) =>
  api.get<BillingDetailsResponse>(`${billing(storePublicId)}/details`);

export const saveBillingDetails = (storePublicId: string, details: BillingDetails) =>
  api.put<BillingDetails>(`${billing(storePublicId)}/details`, details);

export const getCancellation = (storePublicId: string) =>
  api.get<CancellationPreview>(`${billing(storePublicId)}/subscription/cancellation`);

export const cancelPlan = (storePublicId: string) =>
  api.post<StoreBilling>(`${billing(storePublicId)}/subscription/cancellation`);

/** "Keep my plan". */
export const keepPlan = (storePublicId: string) =>
  api.delete<StoreBilling>(`${billing(storePublicId)}/subscription/cancellation`);

export const getMoveToBasic = (storePublicId: string) =>
  api.get<MoveToBasicPreview>(`${billing(storePublicId)}/subscription/basic`);

/** Moves the store to Basic now; the paid plan's unused months become wallet credit. */
export const moveToBasic = (storePublicId: string) =>
  api.post<StoreBilling>(`${billing(storePublicId)}/subscription/basic`);

/*
 * Public: an invoice opened from its emailed link, without signing in. The
 * id comes from the page's URL, so it is encoded: "../" in it must not reach
 * other endpoints with the visitor's cookies.
 */

const invoiceLink = (invoicePublicId: string) =>
  `/billing/invoices/${encodeURIComponent(invoicePublicId)}`;

export const getInvoiceByLink = (invoicePublicId: string, token: string) =>
  api.get<InvoiceView>(invoiceLink(invoicePublicId), { params: { token } });

export const payInvoiceByLink = (invoicePublicId: string, token: string) =>
  api.post<PayResult>(
    `${invoiceLink(invoicePublicId)}/pay`,
    { acceptTerms: true },
    { params: { token } },
  );
