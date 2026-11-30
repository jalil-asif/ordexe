"use client";

import * as React from "react";
import Link from "next/link";
import { Check } from "lucide-react";
import { Button } from "@ordexe/ui/components/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardFooter,
} from "@ordexe/ui/components/card";
import { Badge } from "@ordexe/ui/components/badge";
import { BillingCycleToggle } from "./BillingCycleToggle";
import { ComingSoonBadge } from "@/components/common/coming-soon-badge";
import { formatNumber } from "@ordexe/shared/lib/format";
import { Skeleton } from "@ordexe/ui/components/skeleton";
import { SUBSCRIPTION_FEATURES } from "@/data/subscription-plans";
import { usePlans } from "@/hooks/use-plans";
import {
  formatCurrency,
  getMaxYearlySavingsPercent,
  getPlanPrice,
  isFreePlan,
  isLimitConfig,
  isUnlimited,
} from "@/lib/subscription";
import type {
  BillingCycle,
  SubscriptionFeature,
  SubscriptionFeatureConfig,
  SubscriptionPlan,
} from "@/types/subscription";

export function PricingSection() {
  const [billingCycle, setBillingCycle] =
    React.useState<BillingCycle>("yearly");
  const plans = usePlans();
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

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-start max-w-5xl mx-auto">
          {!plans &&
            [1, 2, 3].map((n) => <Skeleton key={n} className="h-120 rounded-2xl" />)}
          {plans?.map((plan, index) => (
            <PricingCard
              key={plan.key}
              plan={plan}
              previousPlan={plans[index - 1]}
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
  billingCycle: BillingCycle;
}

/** A feature's bullet on a pricing card, or null when the plan doesn't include it. */
function featureLabel(feature: SubscriptionFeature, config: SubscriptionFeatureConfig) {
  if (feature.type !== "count") {
    return !isLimitConfig(config) && config.enabled ? feature.name : null;
  }
  if (!isLimitConfig(config)) return null;
  if (isUnlimited(config.limit)) return `Unlimited ${feature.unit.plural}`;

  const unit = config.limit === 1 ? feature.unit.singular : feature.unit.plural;
  return `${formatNumber(config.limit)} ${unit}`;
}

function PricingCard({ plan, previousPlan, billingCycle }: PricingCardProps) {
  // Only what's new or better than the tier before ("Everything in X, plus").
  const highlights = SUBSCRIPTION_FEATURES.flatMap((feature) => {
    const label = featureLabel(feature, plan.features[feature.key]);
    const previousLabel = previousPlan
      ? featureLabel(feature, previousPlan.features[feature.key])
      : null;
    if (label === null || label === previousLabel) return [];

    return [{ label, comingSoon: feature.comingSoon === true }];
  });

  return (
    <Card className="flex flex-col h-full">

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

      <CardContent className="flex-1 relative z-10">
        <p className="text-sm font-semibold mb-5">{plan.description}</p>

        {previousPlan && (
          <p className="text-sm font-medium mb-3 text-foreground">
            Everything in {previousPlan.name}, plus:
          </p>
        )}

        <ul className="space-y-3.5">
          {highlights.map(({ label, comingSoon }) => (
            <li
              key={label}
              className="flex items-start gap-3 text-sm text-muted-foreground"
            >
              <div className="h-4 w-4 rounded-full flex items-center justify-center shrink-0 mt-0.5 bg-green-500">
                <Check className="h-2.5 w-2.5 stroke-3 text-white" />
              </div>
              <span>
                {label}
                {comingSoon && <ComingSoonBadge />}
              </span>
            </li>
          ))}
        </ul>
      </CardContent>

      <CardFooter className="mt-6 relative z-10">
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
  const captionClass = "text-xs mt-2 text-muted-foreground";

  if (isFreePlan(plan)) {
    return (
      <>
        <div className="mt-4 flex items-baseline text-5xl font-semibold tracking-tight">
          {formatCurrency(0)}
        </div>
        <p className={captionClass}>Free forever, no card required</p>
      </>
    );
  }

  const price = getPlanPrice(plan, billingCycle);
  let monthlyEquivalent: number | null = null;
  if (price && price.unitPrice !== null) {
    monthlyEquivalent =
      price.billingCycle === "yearly" ? Math.round(price.unitPrice / 12) : price.unitPrice;
  }
  const yearlyTotal =
    price?.billingCycle === "yearly" ? price.unitPrice : null;

  return (
    <>
      <div className="mt-4 flex items-baseline gap-1 text-5xl font-semibold tracking-tight">
        {monthlyEquivalent !== null && formatCurrency(monthlyEquivalent)}
        <span className="text-base font-normal text-muted-foreground">
          /month
        </span>
      </div>
      <p className={captionClass}>
        {yearlyTotal !== null
          ? `Billed yearly at ${formatCurrency(yearlyTotal)}`
          : "Billed monthly"}
      </p>
    </>
  );
}
