import { createElement, type ComponentProps } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { PlanCatalog, SubscriptionPlan } from "@/types/subscription";
import { PlanPicker } from "./PlanPicker";

const plan = (key: string, name: string, monthly: number, yearly?: number, isPopular = false): SubscriptionPlan => ({
  key,
  name,
  description: "",
  isPopular,
  features: {},
  prices: [
    { billingCycle: "monthly", unitPrice: monthly },
    ...(yearly === undefined ? [] : [{ billingCycle: "yearly" as const, unitPrice: yearly }]),
  ],
  cta: { label: "", href: "" },
});

// Basic is free, Pro is the popular one.
const catalog: PlanCatalog = {
  features: [],
  plans: [plan("basic", "Basic", 0), plan("pro", "Pro", 499, 4990, true), plan("growth", "Growth", 1299, 12990)],
};

// What marks a plan card, and the plan to look at first. A restyle changes these two lines.
const CARD = '<li class="row-span-7';
const STANDS_OUT = "ring-primary/20";

/** The picker as HTML text, one string per plan card: Basic, Pro, Growth. */
function cards(props: Partial<ComponentProps<typeof PlanPicker>> = {}) {
  const html = renderToStaticMarkup(createElement(PlanPicker, { catalog, onChoose: () => {}, ...props }));
  return html.split(CARD).slice(1);
}

const standsOut = (props: Partial<ComponentProps<typeof PlanPicker>>) =>
  cards(props).map((card) => card.includes(STANDS_OUT));

describe("PlanPicker", () => {
  it("opens on yearly", () => {
    const [basic, pro, growth] = cards();

    expect(basic).toContain("Free forever");
    expect(pro).toContain("Billed yearly at ৳4,990");
    expect(growth).toContain("Billed yearly at ৳12,990");
  });

  it("when the store's own plan is ending, stands it out and lets every paid plan be bought", () => {
    const props = { currentName: "Growth", anyPlan: true };
    const [basic, pro, growth] = cards(props);

    expect(standsOut(props)).toEqual([false, false, true]);
    expect(growth).toContain("Your plan");
    expect(growth).toContain("Choose Growth");
    // A cheaper plan can be chosen too: no dimming, and a button.
    expect(pro).toContain("Choose Pro");
    expect(pro).not.toContain("opacity-60");
    expect(basic).not.toContain("Choose Basic");
  });

  it("when that plan is no longer sold, stands out the popular one", () => {
    const props = { currentName: "Old plan", anyPlan: true };
    const [, pro] = cards(props);

    expect(standsOut(props)).toEqual([false, true, false]);
    expect(pro).toContain("Popular");
    expect(pro).toContain("Choose Pro");
  });

  it("for a locked feature, stands out the plan that unlocks it, mutes the store's own and gives cheaper plans no button", () => {
    const props = { currentName: "Pro", recommendedKey: "growth" };
    const [basic, pro, growth] = cards(props);

    expect(standsOut(props)).toEqual([false, false, true]);
    expect(growth).toContain("Unlocks this");
    expect(growth).toContain("Choose Growth");
    expect(pro).toContain("Your plan");
    expect(pro).toContain("bg-muted/40");
    expect(pro).not.toContain("Choose Pro");
    expect(basic).toContain("opacity-60");
  });

  it("with no feature asked for, stands out nothing, not even the popular plan", () => {
    expect(standsOut({ currentName: "Growth" })).toEqual([false, false, false]);
  });
});
