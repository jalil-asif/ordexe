"use client";

import Link from "next/link";
import { Check } from "lucide-react";
import { Badge } from "@ordexe/ui/components/badge";
import { Button } from "@ordexe/ui/components/button";
import { Card, CardContent } from "@ordexe/ui/components/card";
import { BillingCycleToggle } from "@/components/features/landing/BillingCycleToggle";
import {
  formatCurrency,
  getMonthlyEquivalent,
  getPlanHighlights,
  getPlanPrice,
  getYearlySavingsPercent,
} from "@/lib/subscription";
import { ComingSoonBadge } from "@/components/common/coming-soon-badge";
import type {
  BillingCycle,
  SubscriptionPlan,
  SubscriptionPlanKey,
} from "@/types/subscription";

interface PlanCycleStepProps {
  plans: SubscriptionPlan[];
  cycle: BillingCycle;
  onCycleChange: (cycle: BillingCycle) => void;
  onChoosePlan: (planKey: SubscriptionPlanKey) => void;
  /** Shows "Continue with Basic" (onboarding only). */
  onChooseBasic?: () => void;
}

export function PlanCycleStep({
  plans,
  cycle,
  onCycleChange,
  onChoosePlan,
  onChooseBasic,
}: PlanCycleStepProps) {
  const basic = plans.find((plan) => plan.key === "basic");
  const business = plans.find((plan) => plan.key === "business");
  if (!business) return null;

  const price = getPlanPrice(business, cycle);
  const monthly = getMonthlyEquivalent(business, cycle);
  const savings = getYearlySavingsPercent(business) ?? 0;
  const highlights = getPlanHighlights(business, basic);
  const isYearly = price?.billingCycle === "yearly";

  return (
    <div className="space-y-5">
      <div className="flex justify-center">
        <BillingCycleToggle
          value={cycle}
          onChange={onCycleChange}
          yearlySavingsPercent={savings}
        />
      </div>

      <div
        className={
          onChooseBasic && basic ? "grid gap-4 md:grid-cols-2" : "grid gap-4"
        }
      >
        <Card className="border-primary/40 ring-1 ring-primary/20">
          <CardContent className="space-y-5">
            <div className="flex items-center justify-between gap-3">
              <h3 className="text-lg font-semibold">{business.name}</h3>
              <Badge variant="secondary">Recommended</Badge>
            </div>
            <div>
              <div className="flex items-baseline gap-1">
                <span className="text-3xl font-semibold tracking-tight">
                  {monthly !== null ? formatCurrency(monthly) : "—"}
                </span>
                <span className="text-sm text-muted-foreground">/month</span>
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                {isYearly && price?.unitPrice != null
                  ? `${formatCurrency(price.unitPrice)} billed yearly`
                  : "Billed monthly"}
              </p>
            </div>
            <div className="space-y-2.5">
              {basic && (
                <p className="text-sm font-medium">
                  Everything in {basic.name}, plus:
                </p>
              )}
              <ul className="space-y-2">
                {highlights.map(({ label, comingSoon }) => (
                  <li
                    key={label}
                    className="flex items-start gap-2 text-sm text-muted-foreground"
                  >
                    <Check className="size-4 shrink-0 text-emerald-600 mt-0.5" />
                    <span>
                      {label}
                      {comingSoon && <ComingSoonBadge />}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
            <Button
              type="button"
              className="w-full"
              onClick={() => onChoosePlan(business.key)}
            >
              Continue with {business.name}
              {price?.unitPrice != null &&
                ` · ${formatCurrency(price.unitPrice)}/${isYearly ? "year" : "month"}`}
            </Button>
          </CardContent>
        </Card>

        {onChooseBasic && basic && (
          <Card>
            <CardContent className="space-y-5 h-full flex flex-col">
              <h3 className="text-lg font-semibold">{basic.name}</h3>
              <div>
                <span className="text-3xl font-semibold tracking-tight">
                  {formatCurrency(0)}
                </span>
                <p className="text-xs text-muted-foreground mt-1">
                  Free forever, no payment needed
                </p>
              </div>
              <ul className="space-y-2 flex-1">
                {getPlanHighlights(basic).map(({ label, comingSoon }) => (
                  <li
                    key={label}
                    className="flex items-start gap-2 text-sm text-muted-foreground"
                  >
                    <Check className="size-4 shrink-0 text-emerald-600 mt-0.5" />
                    <span>
                      {label}
                      {comingSoon && <ComingSoonBadge />}
                    </span>
                  </li>
                ))}
              </ul>
              <Button
                type="button"
                variant="outline"
                className="w-full"
                onClick={onChooseBasic}
              >
                Continue with {basic.name}
              </Button>
            </CardContent>
          </Card>
        )}
      </div>

      <p className="text-center text-sm text-muted-foreground">
        Need more seats or a custom setup?{" "}
        <Link href="/contact" className="font-medium text-primary hover:underline">
          Talk to us about Enterprise
        </Link>
      </p>
    </div>
  );
}
