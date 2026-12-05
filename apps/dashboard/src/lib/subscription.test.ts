import { describe, expect, it } from "vitest";
import {
  cheapestPlanWith,
  comparisonValue,
  describeDowngrade,
  featureLabel,
  limitLabel,
  planAllows,
  planHighlights,
  planLead,
  planPriceLines,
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

  it("with `than`, skips a toggle the store already has", () => {
    expect(cheapestPlanWith(plans, "custom-domain", { enabled: false })?.key).toBe("pro");
    expect(cheapestPlanWith(plans, "custom-domain", { enabled: true })).toBeUndefined();
  });

  it("with `than`, finds the cheapest plan with a higher limit, and none above no limit", () => {
    const seats = [
      plan("basic", 0, { "max-staff-accounts": { enabled: true, limit: 1 } }),
      plan("growth", 1299, { "max-staff-accounts": { enabled: true } }),
      plan("pro", 499, { "max-staff-accounts": { enabled: true, limit: 5 } }),
    ];

    expect(cheapestPlanWith(seats, "max-staff-accounts", { enabled: true, limit: 1 })?.key).toBe("pro");
    expect(cheapestPlanWith(seats, "max-staff-accounts", { enabled: true, limit: 5 })?.key).toBe("growth");
    expect(cheapestPlanWith(seats, "max-staff-accounts", { enabled: true })).toBeUndefined();
  });

  it("with `than`, skips a plan that seats the same: Basic and Pro both seat the owner alone", () => {
    const seats = [
      plan("basic", 0, { "max-staff-accounts": { enabled: true, limit: 1 } }),
      plan("pro", 499, { "max-staff-accounts": { enabled: true, limit: 1 } }),
      plan("growth", 1299, { "max-staff-accounts": { enabled: true } }),
    ];

    expect(cheapestPlanWith(seats, "max-staff-accounts", { enabled: true, limit: 1 })?.key).toBe("growth");
  });
});

describe("describeDowngrade", () => {
  const losses = (
    now: Parameters<typeof describeDowngrade>[0],
    basic: Parameters<typeof describeDowngrade>[1],
    features: SubscriptionFeature[],
  ) => describeDowngrade(now, basic, null, features).map((loss) => loss.text);

  it("names a toggle that Basic lacks, in its own words when it has some", () => {
    expect(
      losses({ "custom-domain": { enabled: true } }, { "custom-domain": { enabled: false } }, [domain]),
    ).toEqual(["Custom domain is suspended; the store stays at its Ordexe address"]);

    const support = feature({ key: "dedicated-support", name: "Dedicated support" });
    expect(
      losses(
        { "dedicated-support": { enabled: true } },
        { "dedicated-support": { enabled: false } },
        [support],
      ),
    ).toEqual(["Dedicated support isn't in Basic"]);
  });

  it("counts a limit Basic sets, or lowers, as a loss", () => {
    const basic = { "max-orders": { enabled: true, limit: 30 } };
    const sentence = "Only 30 orders per 30 days stay open; extra orders are locked until you upgrade";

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
        [multiple, staff],
      ),
    ).toEqual([
      { key: "multiple-stores", text: "1 other store pauses on 20 Dec" },
      { key: "max-staff-accounts", text: "Rina and Sohel lose access to this store" },
    ]);
  });

  it("uses the verb that fits one or several", () => {
    const text = (pauses: Parameters<typeof describeDowngrade>[2]) =>
      describeDowngrade({}, {}, pauses, []).map((loss) => loss.text);

    expect(text({ stores: 2, storesOn: "2026-12-20T12:00:00", members: ["Rina"] })).toEqual([
      "2 other stores pause on 20 Dec",
      "Rina loses access to this store",
    ]);
  });

  it("lists what hurts most first, not in the catalog's order", () => {
    const images = feature({ key: "product-images", name: "Images per product", kind: "limit" });
    const support = feature({ key: "dedicated-support", name: "Dedicated support" });
    const now = {
      "product-images": { enabled: true },
      "dedicated-support": { enabled: true },
      "custom-domain": { enabled: true },
    };
    const basic = {
      "product-images": { enabled: true, limit: 1 },
      "dedicated-support": { enabled: false },
      "custom-domain": { enabled: false },
    };

    expect(describeDowngrade(now, basic, null, [images, support, domain]).map((loss) => loss.key)).toEqual([
      "custom-domain",
      "product-images",
      "dedicated-support",
    ]);
  });

  it("keys a feature's loss by the feature, for its icon", () => {
    expect(
      describeDowngrade({ "custom-domain": { enabled: true } }, { "custom-domain": { enabled: false } }, null, [domain]),
    ).toEqual([{ key: "custom-domain", text: "Custom domain is suspended; the store stays at its Ordexe address" }]);
  });

  it("says nothing while Basic's features load", () => {
    expect(losses({ "custom-domain": { enabled: true } }, undefined, [domain])).toEqual([]);
  });

  it("still lists the stores and members that pause when the plans are missing", () => {
    const pauses = { stores: 1, storesOn: "2026-12-20T12:00:00", members: ["Rina"] };

    expect(describeDowngrade(undefined, undefined, pauses, []).map((loss) => loss.key)).toEqual(["multiple-stores", "max-staff-accounts"]);
  });
});

describe("planHighlights", () => {
  const live = [
    feature({ key: "custom-domain", name: "Custom domain", isHighlighted: true }),
    feature({ key: "csv-export", name: "CSV export" }),
    { ...staff, isHighlighted: true },
  ];
  const basic = plan("basic", 0, {
    "custom-domain": { enabled: false },
    "csv-export": { enabled: false },
    "max-staff-accounts": { enabled: true, limit: 1 },
  });
  const pro = plan("pro", 499, {
    "custom-domain": { enabled: true },
    "csv-export": { enabled: true },
    "max-staff-accounts": { enabled: true, limit: 1 },
  });
  const growth = plan("growth", 1299, { ...pro.features, "max-staff-accounts": { enabled: true } });
  const labels = (items: { label: string }[]) => items.map((item) => item.label);

  it("lists every highlighted feature the first plan has", () => {
    expect(labels(planHighlights(basic, undefined, live))).toEqual(["1 staff account"]);
  });

  it("lists only what is new or better than the plan before it", () => {
    // Pro seats the same as Basic, so only Custom domain is new; Growth has no limit.
    expect(labels(planHighlights(pro, basic, live))).toEqual(["Custom domain"]);
    expect(labels(planHighlights(growth, pro, live))).toEqual(["Unlimited staff accounts"]);
  });

  it("also lists the feature a prompt is about, though it is not highlighted", () => {
    expect(planHighlights(pro, basic, live, "csv-export").map((item) => item.key)).toEqual([
      "custom-domain",
      "csv-export",
    ]);
  });
});

describe("planPriceLines", () => {
  const priced = (monthly: number, yearly?: number) => ({
    ...plan("pro", monthly, {}),
    prices: [
      { billingCycle: "monthly" as const, unitPrice: monthly },
      ...(yearly === undefined ? [] : [{ billingCycle: "yearly" as const, unitPrice: yearly }]),
    ],
  });

  it("says free for a plan that costs nothing", () => {
    expect(planPriceLines(plan("basic", 0, {}), "yearly")).toEqual({
      perMonth: 0,
      billed: "Free forever, no card required",
    });
  });

  it("spreads a yearly price over twelve months and says what is billed", () => {
    expect(planPriceLines(priced(499, 4990), "yearly")).toEqual({
      perMonth: 416,
      billed: "Billed yearly at ৳4,990",
    });
  });

  it("shows the monthly price for a monthly cycle, or when there is no yearly one", () => {
    expect(planPriceLines(priced(499, 4990), "monthly")).toEqual({ perMonth: 499, billed: "Billed monthly" });
    expect(planPriceLines(priced(499), "yearly")).toEqual({ perMonth: 499, billed: "Billed monthly" });
  });
});

describe("planLead", () => {
  it("says what a plan adds to the one before, and what the first plan includes", () => {
    expect(planLead(plan("basic", 0, {}))).toBe("Everything in basic, plus:");
    expect(planLead(undefined)).toBe("What's included:");
  });
});
