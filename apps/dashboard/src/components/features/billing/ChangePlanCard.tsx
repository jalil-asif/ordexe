"use client";

import { useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { Button } from "@ordexe/ui/components/button";
import { Card, CardContent } from "@ordexe/ui/components/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@ordexe/ui/components/dialog";
import { BillingCycleToggle } from "@/components/features/landing/BillingCycleToggle";
import { SUBSCRIPTION_PLANS } from "@/data/subscription-plans";
import { useSubscribeToPlan } from "@/hooks/use-billing";
import { toastMutationError } from "@/lib/mutation-errors";
import {
  formatCurrency,
  getMaxYearlySavingsPercent,
  getPlanPrice,
  hasCustomPricing,
  isFreePlan,
} from "@/lib/subscription";
import type { StoreSubscriptionSummary } from "@/types/billing";
import type { BillingCycle, SubscriptionPlan } from "@/types/subscription";

const MAX_YEARLY_SAVINGS = getMaxYearlySavingsPercent(SUBSCRIPTION_PLANS);

const CYCLE_UNITS: Record<BillingCycle, string> = {
  monthly: "month",
  yearly: "year",
};

interface PlanChoice {
  plan: SubscriptionPlan;
  cycle: BillingCycle;
}

interface ChangePlanCardProps {
  storePublicId: string;
  subscription: StoreSubscriptionSummary;
}

/**
 * Switches the store's plan. No payment is taken yet: a paid plan starts at
 * once and lasts one billing cycle, then the store moves back to Basic.
 */
export function ChangePlanCard({ storePublicId, subscription }: ChangePlanCardProps) {
  const [cycle, setCycle] = useState<BillingCycle>(
    subscription.isFree ? "monthly" : subscription.billingCycle,
  );
  const [choice, setChoice] = useState<PlanChoice | null>(null);
  const subscribe = useSubscribeToPlan(storePublicId);

  const confirmChoice = () => {
    if (!choice) return;
    subscribe.mutate(
      { planKey: choice.plan.key, billingCycle: choice.cycle },
      {
        onSuccess: () => {
          toast.success(`Your store is on ${choice.plan.name}`);
          setChoice(null);
        },
        onError: toastMutationError,
      },
    );
  };

  return (
    <Card>
      <CardContent>
        <div className="border-b border-border pb-4 mb-2 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h3 className="text-base font-semibold text-foreground">Change plan</h3>
            <p className="text-xs text-muted-foreground mt-0.5">
              No payment is needed for now. A paid plan lasts one billing
              cycle, then your store moves back to Basic.
            </p>
          </div>
          <BillingCycleToggle
            value={cycle}
            onChange={setCycle}
            yearlySavingsPercent={MAX_YEARLY_SAVINGS}
            className="self-start sm:self-auto shrink-0"
          />
        </div>

        <ul className="divide-y divide-border">
          {SUBSCRIPTION_PLANS.map((plan) => (
            <PlanRow
              key={plan.key}
              plan={plan}
              cycle={cycle}
              subscription={subscription}
              onChoose={(planCycle) => setChoice({ plan, cycle: planCycle })}
            />
          ))}
        </ul>
      </CardContent>

      <Dialog
        open={choice !== null}
        onOpenChange={(open) => {
          if (!open && !subscribe.isPending) setChoice(null);
        }}
      >
        <DialogContent className="sm:max-w-md">
          {choice && (
            <>
              <DialogHeader>
                <DialogTitle>Switch to {choice.plan.name}?</DialogTitle>
                <DialogDescription>
                  {describeChoice(choice, subscription)}
                </DialogDescription>
              </DialogHeader>
              <DialogFooter>
                <Button
                  variant="outline"
                  onClick={() => setChoice(null)}
                  disabled={subscribe.isPending}
                >
                  Cancel
                </Button>
                <Button onClick={confirmChoice} disabled={subscribe.isPending}>
                  {subscribe.isPending
                    ? "Switching..."
                    : `Switch to ${choice.plan.name}`}
                </Button>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>
    </Card>
  );
}

interface PlanRowProps {
  plan: SubscriptionPlan;
  cycle: BillingCycle;
  subscription: StoreSubscriptionSummary;
  onChoose: (cycle: BillingCycle) => void;
}

function PlanRow({ plan, cycle, subscription, onChoose }: PlanRowProps) {
  // Plans without a yearly price (Basic) fall back to monthly.
  const price = getPlanPrice(plan, cycle);
  const isCurrent =
    plan.key === subscription.planKey &&
    (isFreePlan(plan) || price?.billingCycle === subscription.billingCycle);

  let priceLabel = "Custom pricing";
  if (isFreePlan(plan)) priceLabel = "Free";
  else if (price && price.unitPrice !== null) {
    priceLabel = `${formatCurrency(price.unitPrice)} a ${CYCLE_UNITS[price.billingCycle]}`;
  }

  return (
    <li className="flex items-center justify-between gap-4 py-4">
      <div className="min-w-0">
        <p className="font-medium text-foreground">{plan.name}</p>
        <p className="text-sm text-muted-foreground">{priceLabel}</p>
      </div>

      {hasCustomPricing(plan) ? (
        <Button variant="outline" size="sm" asChild>
          <Link href={plan.cta.href}>{plan.cta.label}</Link>
        </Button>
      ) : isCurrent ? (
        <Button variant="outline" size="sm" disabled>
          Current plan
        </Button>
      ) : (
        <Button size="sm" onClick={() => price && onChoose(price.billingCycle)}>
          Switch
        </Button>
      )}
    </li>
  );
}

function describeChoice(
  { plan, cycle }: PlanChoice,
  subscription: StoreSubscriptionSummary,
): string {
  if (isFreePlan(plan)) {
    return "Your store moves to Basic now, and the features and limits of your current plan end right away.";
  }
  const unit = CYCLE_UNITS[cycle];
  if (plan.key === subscription.planKey) {
    return `Your ${plan.name} plan is extended by one ${unit} from its current end date. No payment is needed.`;
  }
  return `Your store moves to ${plan.name} now, for one ${unit}. No payment is needed.`;
}
