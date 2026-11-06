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
}

/* -------------------------------------------------------------------------- */
/*                                 Plan limits                                */
/* -------------------------------------------------------------------------- */

export { PLAN_LIMIT_REACHED, FEATURE_NOT_AVAILABLE } from "@ordexe/shared/lib/api-errors";

/** `GET /stores/:storeId/billing/entitlements`, readable by every member. */
export interface StoreEntitlements {
  features: Partial<Record<SubscriptionFeatureKey, SubscriptionFeatureConfig>>;
}

export interface PlanLimitErrorDetails {
  feature: SubscriptionFeatureKey;
  limit: number;
  current: number;
}
