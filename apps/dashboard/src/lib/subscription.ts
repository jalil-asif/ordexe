import {
  SUBSCRIPTION_CURRENCY,
  SUBSCRIPTION_FEATURES,
  SUBSCRIPTION_PLANS,
  UNLIMITED_LIMIT,
} from "@/data/subscription-plans";
import type {
  ApiSubscriptionPlan,
  BillingCycle,
  SubscriptionPlanKey,
  CountSubscriptionFeature,
  SubscriptionFeature,
  SubscriptionFeatureConfig,
  SubscriptionPlan,
} from "@/types/subscription";

const MONTHS_PER_YEAR = 12;

const currencyFormatter = new Intl.NumberFormat("en-US", {
  maximumFractionDigits: 0,
});

export function formatCurrency(amount: number): string {
  return `${SUBSCRIPTION_CURRENCY.symbol}${currencyFormatter.format(amount)}`;
}

export function isUnlimited(limit: number): boolean {
  return limit === UNLIMITED_LIMIT;
}

export function isLimitConfig(
  config: SubscriptionFeatureConfig,
): config is { limit: number } {
  return "limit" in config;
}

/** Returns the price for a billing cycle, falling back to monthly when the plan has no yearly price. */
export function getPlanPrice(plan: SubscriptionPlan, cycle: BillingCycle) {
  return (
    plan.prices.find((price) => price.billingCycle === cycle) ??
    plan.prices.find((price) => price.billingCycle === "monthly")
  );
}

export function hasCustomPricing(plan: SubscriptionPlan): boolean {
  return plan.prices.every((price) => price.unitPrice === null);
}

export function isFreePlan(plan: SubscriptionPlan): boolean {
  return plan.prices.every((price) => price.unitPrice === 0);
}

/** The amount a customer effectively pays per month on the given cycle. */
export function getMonthlyEquivalent(
  plan: SubscriptionPlan,
  cycle: BillingCycle,
): number | null {
  const price = getPlanPrice(plan, cycle);
  if (!price || price.unitPrice === null) return null;

  return price.billingCycle === "yearly"
    ? Math.round(price.unitPrice / MONTHS_PER_YEAR)
    : price.unitPrice;
}

/** Percentage saved by paying yearly instead of monthly, or null when not applicable. */
export function getYearlySavingsPercent(plan: SubscriptionPlan): number | null {
  const monthly = getPlanPrice(plan, "monthly")?.unitPrice;
  const yearly = plan.prices.find((p) => p.billingCycle === "yearly")?.unitPrice;

  if (!monthly || yearly === null || yearly === undefined) return null;

  const fullYearAtMonthlyRate = monthly * MONTHS_PER_YEAR;
  return Math.round(
    ((fullYearAtMonthlyRate - yearly) / fullYearAtMonthlyRate) * 100,
  );
}

/** The largest yearly saving across all plans, for the billing toggle badge. */
export function getMaxYearlySavingsPercent(plans: SubscriptionPlan[]): number {
  return plans.reduce((max, plan) => {
    const savings = getYearlySavingsPercent(plan);
    return savings !== null && savings > max ? savings : max;
  }, 0);
}

function formatCountLimit(
  feature: CountSubscriptionFeature,
  limit: number,
): string {
  if (isUnlimited(limit)) return `Unlimited ${feature.unit.plural}`;

  const unit = limit === 1 ? feature.unit.singular : feature.unit.plural;
  return `${currencyFormatter.format(limit)} ${unit}`;
}

/**
 * Human-readable bullet for a plan feature, or null when the plan does not include it.
 * Used by the pricing cards, which list only what a plan offers.
 */
export function getIncludedFeatureLabel(
  feature: SubscriptionFeature,
  config: SubscriptionFeatureConfig,
): string | null {
  if (feature.type === "count") {
    return isLimitConfig(config) ? formatCountLimit(feature, config.limit) : null;
  }

  return !isLimitConfig(config) && config.enabled ? feature.name : null;
}

/**
 * Cell value for the comparison table: a string for count features,
 * a boolean for toggle features.
 */
export function getComparisonValue(
  feature: SubscriptionFeature,
  config: SubscriptionFeatureConfig,
): string | boolean {
  if (isLimitConfig(config)) {
    return isUnlimited(config.limit)
      ? "Unlimited"
      : currencyFormatter.format(config.limit);
  }

  return config.enabled;
}

export interface PlanHighlight {
  label: string;
  comingSoon: boolean;
}

/**
 * Feature bullets for a pricing card. When a previous (lower) tier is given,
 * only features that are new or upgraded compared to it are returned, so the
 * card can read "Everything in <previous>, plus: ...".
 */
export function getPlanHighlights(
  plan: SubscriptionPlan,
  previousPlan?: SubscriptionPlan,
): PlanHighlight[] {
  return SUBSCRIPTION_FEATURES.flatMap((feature) => {
    const label = getIncludedFeatureLabel(feature, plan.features[feature.key]);
    if (label === null) return [];

    const previousLabel = previousPlan
      ? getIncludedFeatureLabel(feature, previousPlan.features[feature.key])
      : null;

    return label === previousLabel
      ? []
      : [{ label, comingSoon: feature.comingSoon === true }];
  });
}

export function groupFeaturesByCategory(features: SubscriptionFeature[]) {
  const groups = new Map<string, SubscriptionFeature[]>();

  for (const feature of features) {
    const group = groups.get(feature.category) ?? [];
    group.push(feature);
    groups.set(feature.category, group);
  }

  return Array.from(groups, ([category, items]) => ({ category, items }));
}

/* -------------------------------------------------------------------------- */
/*                         Catalog, checkout & plan intent                    */
/* -------------------------------------------------------------------------- */

const BILLING_CYCLE_LABELS: Record<BillingCycle, string> = {
  monthly: "Monthly",
  yearly: "Yearly",
};

export function formatBillingCycle(cycle: BillingCycle): string {
  return BILLING_CYCLE_LABELS[cycle] ?? cycle;
}

/** Formats an API decimal string such as "1999.00". */
export function formatAmount(amount: string | number | null): string {
  if (amount === null) return "Custom";
  return formatCurrency(Number(amount));
}

/**
 * Overlays live API prices (with ids) and feature limits onto the static
 * catalog, keeping presentation fields (description, CTA, popular flag).
 * The API seeder is the source of truth; in development a warning flags drift
 * so the static mirror used by the landing page can be updated.
 */
export function mergePlanCatalog(
  apiPlans: ApiSubscriptionPlan[],
): SubscriptionPlan[] {
  return SUBSCRIPTION_PLANS.map((plan) => {
    const apiPlan = apiPlans.find((candidate) => candidate.key === plan.key);
    if (!apiPlan) return plan;

    const prices = apiPlan.prices.map((price) => ({
      id: price.id,
      billingCycle: price.billingCycle,
      unitPrice: price.unitPrice === null ? null : Number(price.unitPrice),
    }));

    if (process.env.NODE_ENV === "development") {
      const drift = prices.some((price) => {
        const local = plan.prices.find(
          (candidate) => candidate.billingCycle === price.billingCycle,
        );
        return local?.unitPrice !== price.unitPrice;
      });
      if (drift) {
        console.warn(
          `[subscription] "${plan.key}" prices differ between the API and src/data/subscription-plans.ts`,
        );
      }
    }

    return {
      ...plan,
      prices,
      features: { ...plan.features, ...apiPlan.features },
    };
  });
}

const PURCHASABLE_PLAN_KEYS: SubscriptionPlanKey[] = ["basic", "business"];
const BILLING_CYCLES: BillingCycle[] = ["monthly", "yearly"];

export interface PlanIntent {
  planKey: SubscriptionPlanKey;
  cycle: BillingCycle;
}

/** Pricing-page CTA that carries the chosen plan through sign-up. */
export function getPlanCtaHref(
  plan: SubscriptionPlan,
  cycle: BillingCycle,
): string {
  if (hasCustomPricing(plan)) return plan.cta.href;
  const params = new URLSearchParams({ plan: plan.key });
  if (!isFreePlan(plan)) params.set("cycle", cycle);
  return `${plan.cta.href}?${params.toString()}`;
}

/** Reads `?plan=&cycle=` safely; returns null for anything not self-serve. */
export function parsePlanIntent(
  searchParams: Pick<URLSearchParams, "get">,
): PlanIntent | null {
  const planKey = searchParams.get("plan") as SubscriptionPlanKey | null;
  if (!planKey || !PURCHASABLE_PLAN_KEYS.includes(planKey)) return null;

  const cycle = searchParams.get("cycle") as BillingCycle | null;
  return {
    planKey,
    cycle: cycle && BILLING_CYCLES.includes(cycle) ? cycle : "yearly",
  };
}

/** Query string for forwarding a plan intent to another route. */
export function planIntentQuery(intent: PlanIntent | null): string {
  if (!intent) return "";
  return `?${new URLSearchParams({ plan: intent.planKey, cycle: intent.cycle })}`;
}
