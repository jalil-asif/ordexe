import type {
  BillingCycle,
  SubscriptionFeatureConfig,
  SubscriptionFeatureKey,
  SubscriptionPlanKey,
} from "./subscription";

type BadgeVariant =
  | "default"
  | "secondary"
  | "destructive"
  | "warning"
  | "success"
  | "outline";

/* -------------------------------------------------------------------------- */
/*                              Payment channels                              */
/* -------------------------------------------------------------------------- */

export const PAYMENT_PROVIDER = {
  BKASH: "bkash",
  NAGAD: "nagad",
  ROCKET: "rocket",
  UPAY: "upay",
  BANK_TRANSFER: "bank-transfer",
} as const;

export type PaymentProvider =
  (typeof PAYMENT_PROVIDER)[keyof typeof PAYMENT_PROVIDER];

/** Brand color used for the provider's initial badge (no logos are bundled). */
export const PAYMENT_PROVIDER_COLORS: Record<string, string> = {
  [PAYMENT_PROVIDER.BKASH]: "#E2136E",
  [PAYMENT_PROVIDER.NAGAD]: "#F6921E",
  [PAYMENT_PROVIDER.ROCKET]: "#8C3494",
  [PAYMENT_PROVIDER.UPAY]: "#FFC20E",
};

/** A platform account that receives subscription payments. */
export interface PaymentChannel {
  id: string;
  provider: PaymentProvider;
  type: "mobile-banking" | "bank-transfer";
  label: string;
  accountNumber: string;
  accountName: string | null;
  accountType: "personal" | "merchant" | "agent" | null;
  /** One step per line. */
  instructions: string | null;
  currency: string;
  sortOrder: number;
}

/* -------------------------------------------------------------------------- */
/*                              Payment requests                              */
/* -------------------------------------------------------------------------- */

export const PAYMENT_REQUEST_STATUS = {
  PENDING: "pending",
  APPROVED: "approved",
  REJECTED: "rejected",
  CANCELED: "canceled",
} as const;

export type PaymentRequestStatus =
  (typeof PAYMENT_REQUEST_STATUS)[keyof typeof PAYMENT_REQUEST_STATUS];

export const PAYMENT_REQUEST_STATUS_LABELS: Record<PaymentRequestStatus, string> = {
  [PAYMENT_REQUEST_STATUS.PENDING]: "Under review",
  [PAYMENT_REQUEST_STATUS.APPROVED]: "Approved",
  [PAYMENT_REQUEST_STATUS.REJECTED]: "Rejected",
  [PAYMENT_REQUEST_STATUS.CANCELED]: "Canceled",
};

export const PAYMENT_REQUEST_STATUS_COLORS: Record<
  PaymentRequestStatus,
  BadgeVariant
> = {
  [PAYMENT_REQUEST_STATUS.PENDING]: "warning",
  [PAYMENT_REQUEST_STATUS.APPROVED]: "success",
  [PAYMENT_REQUEST_STATUS.REJECTED]: "destructive",
  [PAYMENT_REQUEST_STATUS.CANCELED]: "outline",
};

export interface PaymentRequest {
  id: string;
  status: PaymentRequestStatus;
  trxId: string;
  senderPhone: string;
  /** Decimal string, e.g. "1999.00". */
  amount: string;
  currency: string;
  note: string | null;
  createdAt: string;
  updatedAt: string;
  plan: { key: SubscriptionPlanKey; name: string };
  price: { id: string; billingCycle: BillingCycle; unitPrice: string | null };
  channel: {
    id: string;
    provider: PaymentProvider;
    label: string;
    accountNumber: string;
  };
  reviewedAt: string | null;
  rejectionReason: string | null;
  resultingSubscriptionId: string | null;
}

interface UserSummary {
  id: string;
  name: string;
  email: string;
}

/** Review-queue item: adds who submitted it and what the store is on now. */
export interface PlatformPaymentRequest extends PaymentRequest {
  store: { id: string; name: string; slug: string };
  requestedBy: UserSummary;
  reviewedBy: UserSummary | null;
  reviewNote: string | null;
  currentSubscription: {
    planKey: SubscriptionPlanKey;
    planName: string;
    billingCycle: BillingCycle;
    cycleEndsAt: string;
  } | null;
}

export interface CreatePaymentRequestPayload {
  subscriptionPriceId: string;
  paymentChannelId: string;
  trxId: string;
  senderPhone: string;
  note?: string;
}

export interface PaymentRequestsQuery {
  status?: PaymentRequestStatus;
  search?: string;
  page?: number;
  limit?: number;
}

export interface Paginated<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
}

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
  id: string;
  status: SubscriptionStatus;
  planKey: SubscriptionPlanKey;
  planName: string;
  billingCycle: BillingCycle;
  unitPrice: string | null;
  currency: string;
  cycleStartedAt: string;
  cycleEndsAt: string;
  isFree: boolean;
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
  entitlements: Partial<Record<SubscriptionFeatureKey, SubscriptionFeatureConfig>>;
  usage: Partial<Record<SubscriptionFeatureKey, FeatureUsage>>;
  pendingPaymentRequest: PaymentRequest | null;
}

/* -------------------------------------------------------------------------- */
/*                                 Plan limits                                */
/* -------------------------------------------------------------------------- */

export const PLAN_LIMIT_REACHED = "PLAN_LIMIT_REACHED";
export const FEATURE_NOT_AVAILABLE = "FEATURE_NOT_AVAILABLE";

/** `GET /stores/:storeId/billing/entitlements`, readable by every member. */
export interface StoreEntitlements {
  features: Partial<Record<SubscriptionFeatureKey, SubscriptionFeatureConfig>>;
}

export interface PlanLimitErrorDetails {
  feature: SubscriptionFeatureKey;
  limit: number;
  current: number;
}

/** Store row in the platform admin store list. */
export interface PlatformStore {
  id: string;
  name: string;
  slug: string;
  createdAt: string;
  owner: { id: string; name: string; email: string } | null;
  subscription: {
    id: string;
    planKey: SubscriptionPlanKey;
    planName: string;
    billingCycle: BillingCycle;
    cycleEndsAt: string;
    isFree: boolean;
  } | null;
}

export interface PlatformStoresQuery {
  search?: string;
  page?: number;
  limit?: number;
}

/** Body of `POST /platform/stores/:storeId/subscription`. */
export interface GrantPlanPayload {
  subscriptionPriceId: string;
  /** ISO date; omitted = one billing cycle (or extend on renewal). */
  cycleEndsAt?: string;
  amount?: string;
  reference?: string;
  note: string;
}
