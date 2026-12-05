import { describe, expect, it } from "vitest";
import {
  cheapestPlanWith,
  comparisonValue,
  describeDowngrade,
  featureLabel,
  limitLabel,
  planAllows,
} from "./subscription";
import type { SubscriptionFeature, SubscriptionPlan } from "@/types/subscription";

const feature = (overrides: Partial<SubscriptionFeature>): SubscriptionFeature => ({
  key: "custom-domain",
  name: "Custom domain",
  description: null,
  category: "Storefront",
  kind: "toggle",
  unitSingular: null,
  unitPlural: null,
  isHighlighted: false,
  ...overrides,
});

const domain = feature({});
const orders = feature({
  key: "max-orders",
  name: "Orders per month",
  kind: "limit",
  unitSingular: "order per month",
  unitPlural: "orders per month",
});
const staff = feature({
  key: "max-staff-accounts",
  name: "Staff accounts",
  kind: "limit",
  unitSingular: "staff account",
  unitPlural: "staff accounts",
});

const plan = (key: string, monthly: number, features: SubscriptionPlan["features"]): SubscriptionPlan => ({
  key,
  name: key,
  description: "",
  isPopular: false,
  features,
  prices: [{ billingCycle: "monthly", unitPrice: monthly }],
  cta: { label: "", href: "" },
});

describe("limitLabel", () => {
  it("says the number with its unit, singular for one", () => {
    expect(limitLabel(orders, { enabled: true, limit: 30 })).toBe("30 orders per month");
    expect(limitLabel(staff, { enabled: true, limit: 1 })).toBe("1 staff account");
  });

  it("says unlimited when the plan has no number", () => {
    expect(limitLabel(orders, { enabled: true })).toBe("Unlimited orders per month");
  });

  it("is empty when the plan doesn't include the feature", () => {
    expect(limitLabel(orders, { enabled: false, limit: 0 })).toBeNull();
    expect(limitLabel(orders, undefined)).toBeNull();
  });
});

describe("featureLabel and comparisonValue", () => {
  it("name a toggle the plan includes, and nothing for one it doesn't", () => {
    expect(featureLabel(domain, { enabled: true })).toBe("Custom domain");
    expect(featureLabel(domain, { enabled: false })).toBeNull();
    expect(comparisonValue(domain, { enabled: true })).toBe(true);
    expect(comparisonValue(domain, { enabled: false })).toBe(false);
  });

  it("show a limit's number, or Unlimited", () => {
    expect(featureLabel(orders, { enabled: true, limit: 30 })).toBe("30 orders per month");
    expect(comparisonValue(orders, { enabled: true, limit: 30 })).toBe("30");
    expect(comparisonValue(orders, { enabled: true })).toBe("Unlimited");
    expect(comparisonValue(orders, { enabled: false, limit: 0 })).toBe(false);
  });
});

describe("planAllows", () => {
  it("follows the plan for a feature that is live", () => {
    expect(planAllows({ "custom-domain": { enabled: true } }, "custom-domain")).toBe(true);
    expect(planAllows({ "custom-domain": { enabled: false } }, "custom-domain")).toBe(false);
  });

  it("restricts nothing for a feature that is switched off, so missing from the plan", () => {
    expect(planAllows({}, "custom-domain")).toBe(true);
  });
});

describe("cheapestPlanWith", () => {
  const plans = [
    plan("basic", 0, { "custom-domain": { enabled: false } }),
    plan("growth", 1299, { "custom-domain": { enabled: true } }),
    plan("pro", 499, { "custom-domain": { enabled: true } }),
  ];

  it("finds the cheapest plan that includes the feature", () => {
    expect(cheapestPlanWith(plans, "custom-domain")?.key).toBe("pro");
  });

  it("finds none when no plan includes it", () => {
    expect(cheapestPlanWith(plans, "csv-export")).toBeUndefined();
  });
});

describe("describeDowngrade", () => {
  const losses = (
    now: Parameters<typeof describeDowngrade>[0],
    basic: Parameters<typeof describeDowngrade>[1],
    features: SubscriptionFeature[],
  ) => describeDowngrade(now, basic, null, "right away", features).losses;

  it("says when the plan is paused", () => {
    expect(describeDowngrade({}, {}, null, "then", []).lead).toBe(
      "Anything beyond the Basic plan will be paused then.",
    );
  });

  it("names a toggle that Basic lacks, in its own words when it has some", () => {
    expect(
      losses({ "custom-domain": { enabled: true } }, { "custom-domain": { enabled: false } }, [domain]),
    ).toEqual(["Your custom domain is suspended; the store stays at its Ordexe address."]);

    const support = feature({ key: "dedicated-support", name: "Dedicated support" });
    expect(
      losses(
        { "dedicated-support": { enabled: true } },
        { "dedicated-support": { enabled: false } },
        [support],
      ),
    ).toEqual(["Dedicated support isn't in Basic."]);
  });

  it("counts a limit Basic sets, or lowers, as a loss", () => {
    const basic = { "max-orders": { enabled: true, limit: 30 } };
    const sentence =
      "Only 30 orders per 30 days open: the ones after that are still taken from shoppers, but locked until you upgrade.";

    expect(losses({ "max-orders": { enabled: true } }, basic, [orders])).toEqual([sentence]);
    expect(losses({ "max-orders": { enabled: true, limit: 100 } }, basic, [orders])).toEqual([sentence]);
  });

  it("loses nothing when Basic's limit is as high, or has none", () => {
    const now = { "max-orders": { enabled: true, limit: 30 } };

    expect(losses(now, { "max-orders": { enabled: true, limit: 30 } }, [orders])).toEqual([]);
    expect(losses(now, { "max-orders": { enabled: true } }, [orders])).toEqual([]);
  });

  it("loses nothing for a feature the plan didn't have", () => {
    expect(
      losses({ "custom-domain": { enabled: false } }, { "custom-domain": { enabled: false } }, [domain]),
    ).toEqual([]);
  });

  it("says stores and team members by name, not as features", () => {
    const multiple = feature({ key: "multiple-stores", name: "Multiple stores" });
    const pauses = { stores: 1, storesOn: "2026-12-20T12:00:00", members: ["Rina", "Sohel"] };

    expect(
      describeDowngrade(
        { "multiple-stores": { enabled: true }, "max-staff-accounts": { enabled: true } },
        { "multiple-stores": { enabled: false }, "max-staff-accounts": { enabled: true, limit: 1 } },
        pauses,
        "then",
        [multiple, staff],
      ).losses,
    ).toEqual([
      "1 other store will be paused on 20 Dec 2026.",
      "Rina and Sohel will lose access to the store.",
    ]);
  });

  it("says nothing while Basic's features load", () => {
    expect(losses({ "custom-domain": { enabled: true } }, undefined, [domain])).toEqual([]);
  });
});
