import type {
  BillingCycle,
  SubscriptionFeatureConfig,
  SubscriptionFeatureKey,
  SubscriptionPlanKey,
} from "./subscription";
import type { Paginated } from "@ordexe/shared/types/pagination";

type BadgeVariant =
  | "default"
  | "secondary"
  | "destructive"
  | "warning"
  | "success"
  | "outline";

/* -------------------------------------------------------------------------- */
/*                           Subscription & usage                             */
/* -------------------------------------------------------------------------- */

export const SUBSCRIPTION_STATUS = {
  ACTIVE: "active",
  TRIALING: "trialing",
  PAST_DUE: "past-due",
  CANCELED: "canceled",
  EXPIRED: "expired",
} as const;

export type SubscriptionStatus =
  (typeof SUBSCRIPTION_STATUS)[keyof typeof SUBSCRIPTION_STATUS];

export const SUBSCRIPTION_STATUS_COLORS: Record<SubscriptionStatus, BadgeVariant> = {
  [SUBSCRIPTION_STATUS.ACTIVE]: "success",
  [SUBSCRIPTION_STATUS.TRIALING]: "default",
  [SUBSCRIPTION_STATUS.PAST_DUE]: "warning",
  [SUBSCRIPTION_STATUS.CANCELED]: "outline",
  [SUBSCRIPTION_STATUS.EXPIRED]: "destructive",
};

export interface StoreSubscriptionSummary {
  id: number;
  publicId: string;
  status: SubscriptionStatus;
  planKey: SubscriptionPlanKey;
  planName: string;
  billingCycle: BillingCycle;
  unitPrice: string | null;
  currency: string;
  cycleStartedAt: string;
  cycleEndsAt: string;
  isFree: boolean;
  /** The plan is switched off: it ends with the paid time and isn't renewed. */
  offSale: boolean;
  /** Set while a cancellation is pending: when the plan ends. */
  cancelAt: string | null;
}

export interface FeatureUsage {
  current: number;
  /** null = unlimited */
  limit: number | null;
  periodStart?: string;
  periodEnd?: string;
}

/** Response of `GET /stores/:storeId/billing/subscription`. */
export interface StoreBilling {
  subscription: StoreSubscriptionSummary;
  wallet: {
    balance: number;
    /** Set aside for the open invoice. */
    held: number;
  };
  openInvoice: Invoice | null;
  entitlements: Partial<Record<SubscriptionFeatureKey, SubscriptionFeatureConfig>>;
  usage: Partial<Record<SubscriptionFeatureKey, FeatureUsage>>;
}

/* -------------------------------------------------------------------------- */
/*                            Invoices and payments                           */
/* -------------------------------------------------------------------------- */

export type InvoiceKind = "new" | "renewal" | "upgrade" | "downgrade";
export type InvoiceStatus = "open" | "paid" | "void";

export const INVOICE_STATUS_COLORS: Record<InvoiceStatus, BadgeVariant> = {
  open: "warning",
  paid: "success",
  void: "outline",
};

/** Money comes as decimal strings, e.g. "1999.00". */
export interface Invoice {
  publicId: string;
  number: string;
  kind: InvoiceKind;
  status: InvoiceStatus;
  planName: string;
  billingCycle: BillingCycle;
  /** The list price of the whole period: `cycles` months when an offer prepaid several. */
  unitPrice: string;
  /** Months paid for: 1, or more when an offer made several free. */
  cycles: number;
  /** An offer taken off the price, and its name. */
  discountName: string | null;
  discountAmount: string;
  /** An upgrade's or downgrade's credit for the plan it replaces. */
  creditAmount: string;
  walletAmount: string;
  amountDue: string;
  currency: string;
  periodStart: string | null;
  periodEnd: string | null;
  dueAt: string;
  paidAt: string | null;
  voidedAt: string | null;
  createdAt: string;
}

export type PaymentStatus = "pending" | "paid" | "failed" | "cancelled" | "expired";

export interface Payment {
  publicId: string;
  method: "eps" | "wallet";
  status: PaymentStatus;
  amount: string;
  /** What EPS charged, processing charge included. */
  totalCharged: string | null;
  processingCharge: string | null;
  /** EPS's name for the method, e.g. BKash. */
  paymentMethod: string | null;
  epsTransactionId: string | null;
  paidAt: string | null;
  /**
   * True only for the payment that paid the invoice. A paid one that didn't
   * (a second payment, a late or short one, one for a replaced invoice) went
   * to the wallet.
   */
  appliedToInvoice: boolean;
  createdAt: string;
}

/**
 * `GET …/billing/payments/:id`: the payment, and its invoice's status now.
 * After a payment that went to the wallet, that is `paid` for a second
 * payment, `void` for a replaced or lapsed invoice, and `open` when it was
 * short (the invoice then asks only for the rest).
 */
export interface StorePayment extends Payment {
  invoiceStatus: InvoiceStatus;
}

export interface BillingDetails {
  name: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  state: string | null;
  postcode: string;
  country: string;
}

/** `GET …/billing/details`: saved, or a draft from the owner's account. */
export interface BillingDetailsResponse {
  saved: boolean;
  details: BillingDetails;
}

/** An invoice as its page shows it. */
export interface InvoiceView extends Invoice {
  store: { publicId: string; name: string; timezone: string };
  billTo: BillingDetails | null;
  payments: Payment[];
}

/** `POST …/billing/quote`: what moving to a plan would cost now. */
export interface Quote {
  kind: InvoiceKind;
  price: { billingCycle: BillingCycle; plan: { key: SubscriptionPlanKey; name: string } };
  unitPrice: number;
  /** Months paid for: 1, or more when an offer made several free. */
  cycles: number;
  discountName: string | null;
  /** The promo code of that offer; null for one that applies by itself. */
  discountCode: string | null;
  discountAmount: number;
  creditAmount: number;
  walletAmount: number;
  amountDue: number;
  /** Known for a renewal; any other change starts when paid. */
  periodStart: string | null;
  periodEnd: string | null;
  dueAt: string;
  /** If paid now: when the new period starts (a renewal: when the current one ends) and ends. */
  startsAt: string;
  endsAt: string;
}

export type PayResult =
  | { status: "paid"; invoice: Invoice }
  | { status: "redirect"; redirectUrl: string; paymentId: string };

/** Cancelling: the plan runs to the end of what was paid. */
export interface CancellationPreview {
  endsAt: string;
  /** What moving to Basic then pauses. */
  pauses: PlanPauses;
}

/** Moving to Basic: the owner's other stores that pause on `storesOn`, and the members who lose access at once. */
export interface PlanPauses {
  stores: number;
  storesOn: string;
  members: string[];
}

/** Moving to Basic now: wallet credit for the paid plan's unused months. */
export interface MoveToBasicPreview {
  credit: number;
  pauses: PlanPauses;
}

export interface WalletEntry {
  publicId: string;
  kind: "credit" | "debit";
  reason: "plan-change" | "late-payment" | "invoice" | "adjustment";
  amount: string;
  balanceAfter: string;
  note: string | null;
  createdAt: string;
  invoice: Pick<Invoice, "publicId" | "number"> | null;
}

export interface StoreWallet {
  balance: number;
  held: number;
  entries: Paginated<WalletEntry>;
}

/** `GET /stores/:storeId/deletion`. */
export interface StoreDeletion {
  scheduled: boolean;
  deleteAt: string;
  /** When the paid plan ends; null on Basic. */
  planEndsAt: string | null;
  /** Wallet credit lost with the store. */
  walletBalance: number;
}

/* -------------------------------------------------------------------------- */
/*                                 Plan limits                                */
/* -------------------------------------------------------------------------- */

/** `GET /stores/:storeId/billing/entitlements`, readable by every member. */
export interface StoreEntitlements {
  features: Partial<Record<SubscriptionFeatureKey, SubscriptionFeatureConfig>>;
  /** Orders, product photos and seats used, against the plan's limits. */
  usage: Partial<Record<SubscriptionFeatureKey, FeatureUsage>>;
  /** Shoppers' bags the storefront turned away this period, and their value; null on plans without a cap. */
  missedOrders: { count: number; value: number } | null;
  plan: {
    name: string;
    isFree: boolean;
    /** When the paid plan ends (its cancellation, if one is pending); null on Basic. */
    endsAt: string | null;
    /** Ends within 7 days and is renewed only if paid; never on a plan that is switched off. */
    renewalDue: boolean;
    /** The plan is switched off: it ends with the paid time and isn't renewed. */
    offSale: boolean;
    /** In the last 7 days: the other stores that pause after it ends, and the members who lose access. */
    pauses: PlanPauses | null;
  };
}
