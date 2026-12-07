import moment from "moment";
import { formatNumber } from "@ordexe/shared/lib/format";
import type {
  BillingCycle,
  SubscriptionFeature,
  SubscriptionFeatureConfig,
  SubscriptionFeatureKey,
  SubscriptionPlan,
} from "@/types/subscription";
import type { PlanPauses } from "@/types/billing";

export const SUBSCRIPTION_CURRENCY = {
  code: "BDT",
  symbol: "৳",
} as const;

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

/**
 * A limit feature's value as a phrase ("30 orders per month", "Unlimited
 * staff accounts"), or null when the plan doesn't include the feature.
 */
export function limitLabel(
  feature: SubscriptionFeature,
  config: SubscriptionFeatureConfig | undefined,
): string | null {
  if (!config?.enabled) return null;
  const plural = feature.unitPlural ?? feature.name.toLowerCase();
  if (config.limit === undefined) return `Unlimited ${plural}`;
  const unit = config.limit === 1 ? (feature.unitSingular ?? plural) : plural;
  return `${formatNumber(config.limit)} ${unit}`;
}

/** A feature's bullet on a pricing card, or null when the plan doesn't include it. */
export function featureLabel(
  feature: SubscriptionFeature,
  config: SubscriptionFeatureConfig | undefined,
): string | null {
  if (feature.kind === "limit") return limitLabel(feature, config);
  return config?.enabled ? feature.name : null;
}

/** A limit shows its number, a toggle a tick or a dash. */
export function comparisonValue(
  feature: SubscriptionFeature,
  config: SubscriptionFeatureConfig | undefined,
): string | boolean {
  if (!config?.enabled) return false;
  if (feature.kind === "toggle") return true;
  return config.limit === undefined ? "Unlimited" : formatNumber(config.limit);
}

/**
 * Whether a plan lets a store use a toggle feature. A feature that is
 * switched off is missing from the plan's features and restricts nothing,
 * as in the API.
 */
export function planAllows(
  features: Partial<Record<SubscriptionFeatureKey, SubscriptionFeatureConfig>>,
  feature: SubscriptionFeatureKey,
): boolean {
  return features[feature]?.enabled ?? true;
}

/** Returns the price for a billing cycle, falling back to monthly (or the only price) when the plan has none for it. */
export function getPlanPrice(plan: SubscriptionPlan, cycle: BillingCycle) {
  return (
    plan.prices.find((price) => price.billingCycle === cycle) ??
    plan.prices.find((price) => price.billingCycle === "monthly") ??
    plan.prices[0]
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

/**
 * A plan card's highlighted features, with only what's new or better than the
 * plan before it ("Everything in X, plus"). `include` is one more feature to
 * list even when it isn't highlighted: the one a prompt is about.
 */
export function planHighlights(
  plan: SubscriptionPlan,
  previous: SubscriptionPlan | undefined,
  features: SubscriptionFeature[],
  include?: SubscriptionFeatureKey,
): { key: SubscriptionFeatureKey; label: string }[] {
  return features.flatMap((feature) => {
    if (!feature.isHighlighted && feature.key !== include) return [];
    const label = featureLabel(feature, plan.features[feature.key]);
    const before = previous ? featureLabel(feature, previous.features[feature.key]) : null;
    return label === null || label === before ? [] : [{ key: feature.key, label }];
  });
}

/** The line above a plan card's features: what it adds to the plan before it; the first plan says what it includes. */
export function planLead(previous: SubscriptionPlan | undefined): string {
  return previous ? `Everything in ${previous.name}, plus:` : "What's included:";
}

/**
 * A plan card's price: the monthly figure (a yearly price is spread over 12
 * months) and how it is billed.
 */
export function planPriceLines(
  plan: SubscriptionPlan,
  cycle: BillingCycle,
): { perMonth: number | null; billed: string } {
  if (isFreePlan(plan)) return { perMonth: 0, billed: "Free forever, no card required" };
  const price = getPlanPrice(plan, cycle);
  if (!price || price.unitPrice === null || price.billingCycle !== "yearly") {
    return { perMonth: price?.unitPrice ?? null, billed: "Billed monthly" };
  }
  return {
    perMonth: Math.round(price.unitPrice / MONTHS_PER_YEAR),
    billed: `Billed yearly at ${formatCurrency(price.unitPrice)}`,
  };
}

/**
 * The cheapest plan, by monthly price, that includes a feature; undefined if
 * none does. With `than`, the cheapest that gives more of it: a toggle
 * `than` lacks, or a higher limit (no limit is the most).
 */
export function cheapestPlanWith(
  plans: SubscriptionPlan[],
  feature: SubscriptionFeatureKey,
  than?: SubscriptionFeatureConfig,
): SubscriptionPlan | undefined {
  const monthly = (plan: SubscriptionPlan) =>
    plan.prices.find((price) => price.billingCycle === "monthly")?.unitPrice ?? Infinity;
  const size = (config: SubscriptionFeatureConfig | undefined) =>
    config?.enabled ? (config.limit ?? Infinity) : -1;
  return plans
    .filter((plan) => size(plan.features[feature]) > size(than))
    .sort((a, b) => monthly(a) - monthly(b))[0];
}

/** The catalog's features by category, in the order the catalog lists them. */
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

type PlanFeatures = Partial<Record<SubscriptionFeatureKey, SubscriptionFeatureConfig>>;

/**
 * What losing a feature means for the store, said plainly; any other: "<name>
 * isn't in Basic". The order is the order they are listed in: what hurts most
 * first, features not here last.
 */
const LOSSES: Record<string, (basic: SubscriptionFeatureConfig) => string> = {
  "custom-domain": () => "Custom domain is suspended; the store stays at its Ordexe address",
  "max-orders": (basic) =>
    `Only ${limitText(basic)} orders per 30 days stay open; extra orders are locked until you upgrade`,
  "branding-removal": () => "The Ordexe badge shows on your storefront again",
  "seo-branding-removal": () => "Your own sharing image stops showing, and “Ordexe” is back on your page titles and descriptions",
  seo: () => "Your search title, description and favicon stop showing, and the search-engine switch goes back on",
  "csv-export": () => "CSV export turns off",
  "csv-import": () => "CSV import turns off",
  "product-images": (basic) =>
    `At most ${limitText(basic)} ${basic.limit === 1 ? "image" : "images"} per product; the extras you have stay, but no new ones`,
  "variant-images": () => "Variant images turn off; the ones you have stay",
};

/** Where a feature's loss goes in the list; features without words of their own go last. */
const lossRank = (key: string) => {
  const place = Object.keys(LOSSES).indexOf(key);
  return place === -1 ? Object.keys(LOSSES).length : place;
};

const limitText = (config: SubscriptionFeatureConfig) =>
  config.limit === undefined ? "" : formatNumber(config.limit);

/** Whether Basic's `then` takes something away from the plan's `now`. */
function isLost(now: SubscriptionFeatureConfig, then: SubscriptionFeatureConfig): boolean {
  if (!now.enabled) return false;
  if (!then.enabled) return true;
  if (then.limit === undefined) return false;
  return now.limit === undefined || then.limit < now.limit;
}

/** "Rina", "Rina and Sohel", "Rina, Sohel and Tania". */
function listNames(names: string[]): string {
  return names.length < 2
    ? names.join("")
    : `${names.slice(0, -1).join(", ")} and ${names[names.length - 1]}`;
}

/**
 * One thing moving to Basic takes away, by the feature it is: the owner's
 * other stores are Multiple stores, the members over Basic's seats Staff
 * accounts.
 */
export interface DowngradeLoss {
  key: string;
  text: string;
}

/**
 * What moving to Basic takes away, one line each: the owner's other stores,
 * the team members over Basic's seats, and every feature Basic lacks or
 * limits more than the plan `now`.
 */
export function describeDowngrade(
  now: PlanFeatures | undefined,
  basic: PlanFeatures | undefined,
  pauses: PlanPauses | null,
  features: SubscriptionFeature[],
): DowngradeLoss[] {
  const losses: DowngradeLoss[] = [];

  if (pauses && pauses.stores > 0) {
    const stores = pauses.stores === 1 ? "1 other store pauses" : `${pauses.stores} other stores pause`;
    losses.push({ key: "multiple-stores", text: `${stores} on ${moment(pauses.storesOn).format("D MMM")}` });
  }
  if (pauses && pauses.members.length > 0) {
    const verb = pauses.members.length === 1 ? "loses" : "lose";
    losses.push({ key: "max-staff-accounts", text: `${listNames(pauses.members)} ${verb} access to this store` });
  }
  const lost: DowngradeLoss[] = [];
  for (const feature of features) {
    // Stores and seats are above, by name.
    if (feature.key === "multiple-stores" || feature.key === "max-staff-accounts") continue;
    const current = now?.[feature.key];
    const then = basic?.[feature.key];
    if (!current || !then || !isLost(current, then)) continue;
    lost.push({ key: feature.key, text: LOSSES[feature.key]?.(then) ?? `${feature.name} isn't in Basic` });
  }

  return [...losses, ...lost.sort((a, b) => lossRank(a.key) - lossRank(b.key))];
}

/** A billing period's length: fixed days, not calendar months or years. */
export const BILLING_PERIODS: Record<BillingCycle, string> = {
  monthly: "30 days",
  yearly: "365 days",
};

