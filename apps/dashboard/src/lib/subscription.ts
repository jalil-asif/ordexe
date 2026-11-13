import moment from "moment";
import { formatNumber } from "@ordexe/shared/lib/format";
import {
  SUBSCRIPTION_CURRENCY,
  SUBSCRIPTION_FEATURES,
  UNLIMITED_LIMIT,
} from "@/data/subscription-plans";
import type {
  BillingCycle,
  CountSubscriptionFeature,
  SubscriptionFeature,
  SubscriptionFeatureConfig,
  SubscriptionPlan,
} from "@/types/subscription";
import type { PlanPauses } from "@/types/billing";

const MONTHS_PER_YEAR = 12;

/** A paid plan warns in its last 7 days (the API's renewal window), red from 3 days left. */
export const RENEWAL_DAYS = 7;
export const URGENT_DAYS = 3;

/** Whole days until a plan ends, rounded up; 0 on its last day. */
export function daysLeft(endsAt: string): number {
  return Math.max(0, Math.ceil(moment(endsAt).diff(moment(), "days", true)));
}

/** Plan prices, in whole taka: 1999 → "৳1,999". Invoice amounts use formatMoney (@ordexe/shared). */
export function formatCurrency(amount: number): string {
  return `${SUBSCRIPTION_CURRENCY.symbol}${formatNumber(Math.round(amount))}`;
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
  return `${formatNumber(limit)} ${unit}`;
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
      : formatNumber(config.limit);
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

/** What Basic pauses, e.g. "2 team members will be paused then. 1 other store will be paused on 22 Nov 2026." */
export function describePauses({ stores, storesOn, members }: PlanPauses, when: string): string {
  return [
    members > 0 && `${members} team member${members > 1 ? "s" : ""} will be paused ${when}.`,
    stores > 0 &&
      `${stores} other store${stores > 1 ? "s" : ""} will be paused on ${moment(storesOn).format("D MMM YYYY")}.`,
  ]
    .filter(Boolean)
    .join(" ");
}

export function formatBillingCycle(cycle: BillingCycle): string {
  return BILLING_CYCLE_LABELS[cycle] ?? cycle;
}

/** A billing period's length: fixed days, not calendar months or years. */
export const BILLING_PERIODS: Record<BillingCycle, string> = {
  monthly: "30 days",
  yearly: "365 days",
};

