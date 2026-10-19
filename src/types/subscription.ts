/**
 * Subscription plan types.
 *
 * These mirror the subscription module in `ordexe-api`
 * (`src/modules/subscriptions/entities`). Keep them in sync when the API changes.
 */

export type BillingCycle = "monthly" | "yearly";

export type SubscriptionPlanKey = "basic" | "business" | "enterprise";

export type SubscriptionFeatureKey =
  | "max-orders"
  | "max-images"
  | "local-payments"
  | "card-payments"
  | "custom-domain"
  | "whatsapp-automation"
  | "branding-removal"
  | "multiple-stores"
  | "max-staff-accounts"
  | "dedicated-account-manager"
  | "csv-import-export";

export type SubscriptionFeatureCategory =
  | "Store & Orders"
  | "Payments"
  | "Growth & Support";

interface SubscriptionFeatureBase {
  key: SubscriptionFeatureKey;
  name: string;
  category: SubscriptionFeatureCategory;
  /** Short explanation shown as a tooltip in the comparison table. */
  description?: string;
  /** Listed in the plans but not built yet; shown with a "Soon" badge. */
  comingSoon?: boolean;
}

/** A numeric limit, e.g. "Max orders per month". */
export interface CountSubscriptionFeature extends SubscriptionFeatureBase {
  type: "count";
  /** Labels used to render a limit, e.g. "1 staff account" / "5 staff accounts". */
  unit: { singular: string; plural: string };
}

/** An on/off capability, e.g. "Custom domain". */
export interface ToggleSubscriptionFeature extends SubscriptionFeatureBase {
  type: "toggle";
}

export type SubscriptionFeature =
  | CountSubscriptionFeature
  | ToggleSubscriptionFeature;

/** Per-plan feature value. Matches `SubscriptionPlanFeature.config` in the API. */
export type SubscriptionFeatureConfig = { limit: number } | { enabled: boolean };

export interface SubscriptionPrice {
  /** Present once the catalog is merged with the API; required to purchase. */
  id?: string;
  billingCycle: BillingCycle;
  /** Price in the default currency. `null` means custom pricing (Enterprise). */
  unitPrice: number | null;
}

export interface SubscriptionPlan {
  key: SubscriptionPlanKey;
  name: string;
  /** One-line audience description shown on the pricing card. */
  description: string;
  prices: SubscriptionPrice[];
  features: Record<SubscriptionFeatureKey, SubscriptionFeatureConfig>;
  /** Highlights the plan as the recommended choice. */
  isPopular?: boolean;
  cta: {
    label: string;
    href: string;
  };
}

/** Plan as returned by `GET /billing/plans` (decimal prices are strings). */
export interface ApiSubscriptionPlan {
  id: string;
  key: string;
  name: string;
  prices: {
    id: string;
    billingCycle: BillingCycle;
    unitPrice: string | null;
    currency: string;
  }[];
  features: Partial<Record<SubscriptionFeatureKey, SubscriptionFeatureConfig>>;
}
