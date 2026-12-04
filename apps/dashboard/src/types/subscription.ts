/**
 * Subscription plan types.
 *
 * These mirror `GET /billing/plans` in `ordexe-api` (`src/modules/plans`).
 * Keep them in sync when the API changes.
 */

export type BillingCycle = "monthly" | "yearly";

/** A plan key, e.g. "basic", "pro": the catalog decides which exist. */
export type SubscriptionPlanKey = string;

/** A feature key, e.g. "custom-domain": the catalog decides which are live. */
export type SubscriptionFeatureKey = string;

/** A live feature, as the catalog lists it. */
export interface SubscriptionFeature {
  key: SubscriptionFeatureKey;
  name: string;
  /** Short explanation, shown as a tooltip in the comparison table. */
  description: string | null;
  category: string;
  /** A toggle is on or off; a limit is a number. */
  kind: "toggle" | "limit";
  /** Labels used to render a limit, e.g. "staff account" / "staff accounts". */
  unitSingular: string | null;
  unitPlural: string | null;
  /** Shown on the pricing cards, not only in the comparison table. */
  isHighlighted: boolean;
}

/**
 * A plan's value for a feature. `enabled` is false when the plan doesn't
 * include it; a limit feature with no `limit` has no limit.
 */
export interface SubscriptionFeatureConfig {
  enabled: boolean;
  limit?: number;
}

export interface SubscriptionPrice {
  billingCycle: BillingCycle;
  /** Price in the default currency. */
  unitPrice: number;
}

export interface SubscriptionPlan {
  key: SubscriptionPlanKey;
  name: string;
  /** One-line audience description shown on the pricing card. */
  description: string;
  prices: SubscriptionPrice[];
  features: Record<SubscriptionFeatureKey, SubscriptionFeatureConfig>;
  /** Highlights the plan as the recommended choice. */
  isPopular: boolean;
  cta: {
    label: string;
    href: string;
  };
}

/** The plans on sale and the features that are live, with the plans' values. */
export interface PlanCatalog {
  plans: SubscriptionPlan[];
  features: SubscriptionFeature[];
}
