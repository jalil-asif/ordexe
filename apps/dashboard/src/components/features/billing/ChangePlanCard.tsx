"use client";

import { useState } from "react";
import { Button } from "@ordexe/ui/components/button";
import { Card, CardContent } from "@ordexe/ui/components/card";
import { BillingCycleToggle } from "@/components/features/landing/BillingCycleToggle";
import { Skeleton } from "@ordexe/ui/components/skeleton";
import { usePlans } from "@/hooks/use-plans";
import {
  BILLING_PERIODS,
  formatCurrency,
  getMaxYearlySavingsPercent,
  getPlanPrice,
  isFreePlan,
} from "@/lib/subscription";
import type { PlanChoicePayload } from "@/services/billing.service";
import type { StoreBilling } from "@/types/billing";
import type { BillingCycle, SubscriptionPlan } from "@/types/subscription";
import { MoveToBasicDialog } from "./MoveToBasicDialog";
import { PlanChangeDialog } from "./PlanChangeDialog";

const CYCLE_UNITS: Record<BillingCycle, string> = {
  monthly: `month (${BILLING_PERIODS.monthly})`,
  yearly: `year (${BILLING_PERIODS.yearly})`,
};

interface ChangePlanCardProps {
  storePublicId: string;
  billing: StoreBilling;
  /** Why plan changes are blocked now, if they are. */
  lockedReason: string | null;
}

/**
 * Buys, renews, upgrades or downgrades: the dialog shows the API's price for
 * the change, then pays it. Choosing Basic moves there now, with credit.
 */
export function ChangePlanCard({ storePublicId, billing, lockedReason }: ChangePlanCardProps) {
  const { subscription } = billing;
  const [cycle, setCycle] = useState<BillingCycle>(
    subscription.isFree ? "monthly" : subscription.billingCycle,
  );
  const [choice, setChoice] = useState<PlanChoicePayload | null>(null);
  const [movingToBasic, setMovingToBasic] = useState(false);
  const plans = usePlans();

  return (
    <Card>
      <CardContent>
        <div className="border-b border-border pb-4 mb-2 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h3 className="text-base font-semibold text-foreground">Change plan</h3>
            <p className="text-xs text-muted-foreground mt-0.5">
              {lockedReason ??
                "Your wallet credit is used first. Renewing early adds time after your current period."}
            </p>
          </div>
          <BillingCycleToggle
            value={cycle}
            onChange={setCycle}
            yearlySavingsPercent={getMaxYearlySavingsPercent(plans ?? [])}
            className="self-start sm:self-auto shrink-0"
          />
        </div>

        {!plans && <Skeleton className="h-48 rounded-xl" />}
        <ul className="divide-y divide-border">
          {plans?.map((plan) => (
            <PlanRow
              key={plan.key}
              plan={plan}
              cycle={cycle}
              billing={billing}
              disabled={lockedReason !== null}
              onChoose={(planCycle) =>
                isFreePlan(plan)
                  ? setMovingToBasic(true)
                  : setChoice({ planKey: plan.key, billingCycle: planCycle })
              }
            />
          ))}
        </ul>
      </CardContent>

      <PlanChangeDialog
        storePublicId={storePublicId}
        choice={choice}
        onClose={() => setChoice(null)}
      />
      <MoveToBasicDialog
        storePublicId={storePublicId}
        planName={subscription.planName}
        open={movingToBasic}
        onClose={() => setMovingToBasic(false)}
      />
    </Card>
  );
}

interface PlanRowProps {
  plan: SubscriptionPlan;
  cycle: BillingCycle;
  billing: StoreBilling;
  disabled: boolean;
  onChoose: (cycle: BillingCycle) => void;
}

function PlanRow({ plan, cycle, billing, disabled, onChoose }: PlanRowProps) {
  const { subscription } = billing;
  // Plans without a yearly price (Basic) fall back to monthly.
  const price = getPlanPrice(plan, cycle);
  const isCurrent =
    plan.key === subscription.planKey &&
    (isFreePlan(plan) || price?.billingCycle === subscription.billingCycle);

  let priceLabel = "";
  if (price && price.unitPrice !== null) {
    priceLabel = `${formatCurrency(price.unitPrice)} a ${CYCLE_UNITS[price.billingCycle]}`;
  }
  if (isFreePlan(plan)) priceLabel = "Free";

  let action = "Choose";
  if (isCurrent) action = "Renew early";
  if (isFreePlan(plan)) action = "Move to Basic";

  return (
    <li className="flex items-center justify-between gap-4 py-4">
      <div className="min-w-0">
        <p className="font-medium text-foreground">
          {plan.name}
          {isCurrent && <span className="ml-2 text-xs text-muted-foreground">Current plan</span>}
        </p>
        <p className="text-sm text-muted-foreground">{priceLabel}</p>
      </div>
      {!(isCurrent && isFreePlan(plan)) && (
        <Button
          size="sm"
          variant={isCurrent || isFreePlan(plan) ? "outline" : "default"}
          disabled={disabled || (isFreePlan(plan) && subscription.isFree)}
          onClick={() => price && onChoose(price.billingCycle)}
        >
          {action}
        </Button>
      )}
    </li>
  );
}
