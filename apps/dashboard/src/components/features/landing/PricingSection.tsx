"use client";

import * as React from "react";
import Link from "next/link";
import { Check } from "lucide-react";
import { Button } from "@ordexe/ui/components/button";
import {
  Card,
  CardHeader,
  CardTitle,
  CardFooter,
} from "@ordexe/ui/components/card";
import { Badge } from "@ordexe/ui/components/badge";
import { BillingCycleToggle } from "./BillingCycleToggle";
import { Skeleton } from "@ordexe/ui/components/skeleton";
import { usePlanCatalog } from "@/hooks/use-plans";
import {
  formatCurrency,
  getMaxYearlySavingsPercent,
  isFreePlan,
  planHighlights,
  planLead,
  planPriceLines,
} from "@/lib/subscription";
import type {
  BillingCycle,
  SubscriptionFeature,
  SubscriptionPlan,
} from "@/types/subscription";

export function PricingSection() {
  const [billingCycle, setBillingCycle] =
    React.useState<BillingCycle>("yearly");
  const catalog = usePlanCatalog();
  const plans = catalog?.plans;
  const maxYearlySavings = getMaxYearlySavingsPercent(plans ?? []);

  return (
    <>
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-size-[40px_40px] mask-[radial-gradient(ellipse_at_center,black_20%,transparent_70%)] pointer-events-none" />

      <div className="mx-auto max-w-7xl px-4 md:px-8 relative z-10">
        <div className="flex flex-col items-center text-center space-y-3 mb-10">
          <h2 className="font-heading text-3xl sm:text-4xl font-medium">
            Plans and Pricing
          </h2>
          <p className="text-base sm:text-lg text-muted-foreground max-w-2xl">
            Start free today. Paying yearly saves up to {maxYearlySavings}%.
          </p>

          <BillingCycleToggle
            value={billingCycle}
            onChange={setBillingCycle}
            yearlySavingsPercent={maxYearlySavings}
            className="mt-6"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 md:gap-x-6 max-w-5xl mx-auto">
          {!plans &&
            [1, 2, 3].map((n) => <Skeleton key={n} className="h-120 rounded-2xl max-md:mb-6" />)}
          {catalog && plans?.map((plan, index) => (
            <PricingCard
              key={plan.key}
              plan={plan}
              previousPlan={plans[index - 1]}
              features={catalog.features}
              billingCycle={billingCycle}
            />
          ))}
        </div>

        <p className="mt-8 max-w-3xl mx-auto text-center text-xs leading-relaxed text-muted-foreground">
          Monthly = 30 days, yearly = 365 days. A 2–3.3% processing charge is
          added on the payment page, depending on the method. No automatic
          renewals: we email an invoice before your plan ends.{" "}
          <Link href="/refund" className="underline hover:text-foreground">
            Refund policy
          </Link>
        </p>
      </div>
    </>
  );
}

interface PricingCardProps {
  plan: SubscriptionPlan;
  previousPlan?: SubscriptionPlan;
  features: SubscriptionFeature[];
  billingCycle: BillingCycle;
}

/**
 * A subgrid over 5 rows the three cards share (header, description, lead
 * line, features, button), so the lists start level and the buttons sit on
 * one line. The features inside a card flow on their own: a label that wraps
 * in one card leaves the others alone.
 */
function PricingCard({ plan, previousPlan, features, billingCycle }: PricingCardProps) {
  const highlights = planHighlights(plan, previousPlan, features);

  return (
    <Card className="row-span-5 grid grid-rows-subgrid gap-y-0 max-md:mb-6">

      <CardHeader className="relative z-10">
        <div className="flex items-center gap-3">
          <CardTitle className="text-xl font-medium">{plan.name}</CardTitle>
          {plan.isPopular && (
            <Badge
              variant="secondary"
              className="bg-orange-500/15 text-orange-600 hover:bg-orange-500/20 border-orange-500/20 shadow-none px-2.5 py-0.5 text-xs font-semibold"
            >
              🔥 Popular
            </Badge>
          )}
        </div>

        <PlanPrice plan={plan} billingCycle={billingCycle} />
      </CardHeader>

      <p className="relative z-10 px-6 pt-6 text-sm font-semibold">{plan.description}</p>

      <p className="relative z-10 px-6 pt-5 text-sm font-medium text-foreground">
        {planLead(previousPlan)}
      </p>

      <ul className="relative z-10 space-y-3.5 px-6 pt-3.5">
        {highlights.map(({ key, label }) => (
          <li
            key={key}
            className="flex items-start gap-3 text-sm text-muted-foreground"
          >
            <div className="h-4 w-4 rounded-full flex items-center justify-center shrink-0 mt-0.5 bg-green-500">
              <Check className="h-2.5 w-2.5 stroke-3 text-white" />
            </div>
            <span>{label}</span>
          </li>
        ))}
      </ul>

      <CardFooter className="relative z-10 pt-12">
        <Button asChild variant="outline" className="w-full h-11">
          <Link href={plan.cta.href}>{plan.cta.label}</Link>
        </Button>
      </CardFooter>
    </Card>
  );
}

interface PlanPriceProps {
  plan: SubscriptionPlan;
  billingCycle: BillingCycle;
}

function PlanPrice({ plan, billingCycle }: PlanPriceProps) {
  const { perMonth, billed } = planPriceLines(plan, billingCycle);

  return (
    <>
      <div className="mt-4 flex items-baseline gap-1 text-5xl font-semibold tracking-tight">
        {perMonth !== null && formatCurrency(perMonth)}
        {!isFreePlan(plan) && (
          <span className="text-base font-normal text-muted-foreground">
            /month
          </span>
        )}
      </div>
      <p className="text-xs mt-2 text-muted-foreground">{billed}</p>
    </>
  );
}
