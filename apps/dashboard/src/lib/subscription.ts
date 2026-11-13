import moment from "moment";
import { formatNumber } from "@ordexe/shared/lib/format";
import {
  SUBSCRIPTION_CURRENCY,
  UNLIMITED_LIMIT,
} from "@/data/subscription-plans";
import type {
  BillingCycle,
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

/** Percentage saved by paying yearly instead of monthly, or null when not applicable. */
function getYearlySavingsPercent(plan: SubscriptionPlan): number | null {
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

/** e.g. "2 team members will be paused then. 1 other store will be paused on 22 Nov 2026." */
export function describePauses(pauses: PlanPauses, when: string) {
  const notes: string[] = [];

  if (pauses.members > 0) {
    const members = pauses.members === 1 ? "1 team member" : `${pauses.members} team members`;
    notes.push(`${members} will be paused ${when}.`);
  }

  if (pauses.stores > 0) {
    const stores = pauses.stores === 1 ? "1 other store" : `${pauses.stores} other stores`;
    notes.push(`${stores} will be paused on ${moment(pauses.storesOn).format("D MMM YYYY")}.`);
  }

  return notes.join(" ");
}

/** A billing period's length: fixed days, not calendar months or years. */
export const BILLING_PERIODS: Record<BillingCycle, string> = {
  monthly: "30 days",
  yearly: "365 days",
};

