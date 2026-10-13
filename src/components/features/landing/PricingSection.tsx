"use client";

import * as React from "react";
import Link from "next/link";
import { Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardFooter,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { SUBSCRIPTION_PLANS } from "@/data/subscription-plans";
import {
  formatCurrency,
  getMaxYearlySavingsPercent,
  getMonthlyEquivalent,
  getPlanHighlights,
  getPlanPrice,
  hasCustomPricing,
  isFreePlan,
} from "@/lib/subscription";
import type { BillingCycle, SubscriptionPlan } from "@/types/subscription";

const MAX_YEARLY_SAVINGS = getMaxYearlySavingsPercent(SUBSCRIPTION_PLANS);

export function PricingSection() {
  const [billingCycle, setBillingCycle] =
    React.useState<BillingCycle>("yearly");

  return (
    <>
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-size-[40px_40px] mask-[radial-gradient(ellipse_at_center,black_20%,transparent_70%)] pointer-events-none" />

      <div className="mx-auto max-w-7xl px-4 md:px-8 relative z-10">
        <div className="flex flex-col items-center text-center space-y-3 mb-10">
          <h2 className="font-heading text-3xl sm:text-4xl font-medium">
            Plans and Pricing
          </h2>
          <p className="text-base sm:text-lg text-muted-foreground max-w-2xl">
            Start free and upgrade as your store grows. Pay yearly and save up
            to {MAX_YEARLY_SAVINGS}%.
          </p>

          <BillingCycleToggle value={billingCycle} onChange={setBillingCycle} />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-start max-w-5xl mx-auto">
          {SUBSCRIPTION_PLANS.map((plan, index) => (
            <PricingCard
              key={plan.key}
              plan={plan}
              previousPlan={SUBSCRIPTION_PLANS[index - 1]}
              billingCycle={billingCycle}
            />
          ))}
        </div>
      </div>
    </>
  );
}

interface BillingCycleToggleProps {
  value: BillingCycle;
  onChange: (cycle: BillingCycle) => void;
}

function BillingCycleToggle({ value, onChange }: BillingCycleToggleProps) {
  const options: { cycle: BillingCycle; label: string }[] = [
    { cycle: "monthly", label: "Monthly" },
    { cycle: "yearly", label: "Yearly" },
  ];

  return (
    <div
      role="radiogroup"
      aria-label="Billing cycle"
      className="h-11 mt-6 flex items-center p-1 bg-muted rounded-full border border-border/50"
    >
      {options.map(({ cycle, label }) => {
        const isActive = value === cycle;
        return (
          <button
            key={cycle}
            type="button"
            role="radio"
            aria-checked={isActive}
            onClick={() => onChange(cycle)}
            className={cn(
              "flex items-center gap-2 px-5 py-1.5 rounded-full text-sm font-medium transition-all duration-300",
              isActive
                ? "bg-background text-foreground shadow"
                : "text-muted-foreground hover:text-foreground",
            )}
          >
            {label}
            {cycle === "yearly" && MAX_YEARLY_SAVINGS > 0 && (
              <span className="text-[10px] bg-primary/10 text-primary px-2 py-0.5 rounded-full font-semibold">
                Save {MAX_YEARLY_SAVINGS}%
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}

interface PricingCardProps {
  plan: SubscriptionPlan;
  previousPlan?: SubscriptionPlan;
  billingCycle: BillingCycle;
}

function PricingCard({ plan, previousPlan, billingCycle }: PricingCardProps) {
  const isEnterprise = hasCustomPricing(plan);
  const highlights = getPlanHighlights(plan, previousPlan);

  return (
    <Card
      className={cn(
        "flex flex-col h-full",
        isEnterprise && "bg-zinc-950/80 text-zinc-50 border-zinc-800/60",
      )}
    >
      {isEnterprise && (
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff0a_1px,transparent_1px),linear-gradient(to_bottom,#ffffff0a_1px,transparent_1px)] bg-size-[40px_40px] mask-[radial-gradient(ellipse_at_center,black_30%,transparent_80%)] pointer-events-none" />
      )}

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
          <p
            className={cn(
              "text-sm font-medium mb-3",
              isEnterprise ? "text-zinc-300" : "text-foreground",
            )}
          >
            Everything in {previousPlan.name}, plus:
          </p>
        )}

        <ul className="space-y-3.5">
          {highlights.map((label) => (
            <li
              key={label}
              className={cn(
                "flex items-start gap-3 text-sm",
                isEnterprise ? "text-zinc-300" : "text-muted-foreground",
              )}
            >
              <div
                className={cn(
                  "h-4 w-4 rounded-full flex items-center justify-center shrink-0 mt-0.5",
                  isEnterprise ? "bg-zinc-50" : "bg-green-500",
                )}
              >
                <Check
                  className={cn(
                    "h-2.5 w-2.5 stroke-3",
                    isEnterprise ? "text-zinc-950" : "text-white",
                  )}
                />
              </div>
              <span>{label}</span>
            </li>
          ))}
        </ul>
      </CardContent>

      <CardFooter className="mt-6 relative z-10">
        <Button
          asChild
          variant={isEnterprise ? "default" : "outline"}
          className={cn(
            "w-full h-11",
            isEnterprise && "bg-zinc-50 text-zinc-950 hover:bg-zinc-200",
          )}
        >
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
  const isEnterprise = hasCustomPricing(plan);
  const captionClass = cn(
    "text-xs mt-2",
    isEnterprise ? "text-zinc-400" : "text-muted-foreground",
  );

  if (isEnterprise) {
    return (
      <>
        <div className="mt-4 flex items-baseline text-5xl font-semibold tracking-tight">
          Custom
        </div>
        <p className={captionClass}>Tailored pricing for your business</p>
      </>
    );
  }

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
  const monthlyEquivalent = getMonthlyEquivalent(plan, billingCycle);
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
