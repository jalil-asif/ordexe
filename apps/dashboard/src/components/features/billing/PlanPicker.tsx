"use client";

import { useState } from "react";
import { Check } from "lucide-react";
import { Badge } from "@ordexe/ui/components/badge";
import { Button } from "@ordexe/ui/components/button";
import { cn } from "@ordexe/ui/lib/utils";
import { BillingCycleToggle } from "@/components/features/landing/BillingCycleToggle";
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
  PlanCatalog,
  SubscriptionFeatureKey,
  SubscriptionPlan,
} from "@/types/subscription";

/** How many features a card lists; the rest are a count. */
const SHOWN = 4;

interface PlanPickerProps {
  catalog: PlanCatalog;
  /** The store's plan, by name: marked as theirs, and the plans below it get no button. */
  currentName?: string;
  /** The plan that gives what was asked for: the one to look at first. */
  recommendedKey?: string;
  /** What was asked for: listed first in its plans. */
  feature?: SubscriptionFeatureKey;
  /** The cycle shown until one is picked. */
  defaultCycle: BillingCycle;
  /** Given for the store owner only: choosing a plan to buy, with the cycle shown. */
  onChoose?: (plan: SubscriptionPlan, cycle: BillingCycle) => void;
}

/**
 * The plans side by side, each with its price and what it adds, and a button
 * to buy it. Every card is a subgrid over the same 7 rows (name, description,
 * price, billing, lead line, features, button), so the lists start level and
 * the buttons sit on one line. The features inside a card flow on their own: a
 * label that wraps in one card leaves the others alone.
 */
export function PlanPicker({
  catalog,
  currentName,
  recommendedKey,
  feature,
  defaultCycle,
  onChoose,
}: PlanPickerProps) {
  const [picked, setPicked] = useState<BillingCycle | null>(null);
  const cycle = picked ?? defaultCycle;
  const { plans, features } = catalog;
  const currentIndex = plans.findIndex((plan) => plan.name === currentName);

  return (
    <div className="space-y-4">
      <BillingCycleToggle
        value={cycle}
        onChange={setPicked}
        yearlySavingsPercent={getMaxYearlySavingsPercent(plans)}
        className="mx-auto h-10 w-fit"
      />

      <ul className="grid gap-x-3 sm:grid-cols-3">
        {plans.map((plan, index) => {
          const previous = plans[index - 1];
          const isCurrent = index === currentIndex;
          const isBelow = currentIndex !== -1 && index < currentIndex;
          const recommended = plan.key === recommendedKey;
          const canBuy = Boolean(onChoose) && !isCurrent && !isBelow && !isFreePlan(plan);
          const { perMonth, billed } = planPriceLines(plan, cycle);
          // What was asked for comes first; the sort keeps the rest in order.
          const items = planHighlights(plan, previous, features, feature).sort(
            (a, b) => Number(b.key === feature) - Number(a.key === feature),
          );
          const hidden = items.length - SHOWN;

          return (
            <li
              key={plan.key}
              className={cn(
                "row-span-7 grid grid-rows-subgrid rounded-2xl border p-5 transition-colors max-sm:mb-3",
                recommended
                  ? "border-primary/60 bg-primary/5 shadow-sm ring-1 ring-primary/20 max-sm:order-first"
                  : "border-border bg-card",
                isCurrent && "bg-muted/40",
                isBelow && "opacity-60",
              )}
            >
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-heading text-base font-semibold text-foreground">{plan.name}</h3>
                {recommended && <Badge>Unlocks this</Badge>}
                {isCurrent && <Badge variant="outline">Your plan</Badge>}
              </div>
              <p className="mt-1 text-xs text-muted-foreground">{plan.description}</p>

              <div className="mt-4 flex items-baseline gap-1">
                <span className="text-3xl font-semibold tracking-tight text-foreground tabular-nums">
                  {perMonth === null ? "" : perMonth === 0 ? "Free" : formatCurrency(perMonth)}
                </span>
                {!isFreePlan(plan) && <span className="text-sm text-muted-foreground">/month</span>}
              </div>
              <p className="mt-1 text-xs text-muted-foreground">{billed}</p>

              <p className="mt-4 border-t border-border/60 pt-4 text-xs font-medium text-foreground">
                {planLead(previous)}
              </p>
              <div>
                <ul className="space-y-2.5 pt-3 text-sm">
                  {items.slice(0, SHOWN).map(({ key, label }) => (
                    <li key={key} className="flex items-start gap-2.5">
                      <span className="mt-0.5 flex size-4 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
                        <Check className="size-3 stroke-3" />
                      </span>
                      <span className={key === feature ? "font-medium text-foreground" : "text-muted-foreground"}>
                        {label}
                      </span>
                    </li>
                  ))}
                </ul>
                {hidden > 0 && <p className="mt-2.5 pl-6.5 text-xs text-muted-foreground">+{hidden} more</p>}
              </div>

              <div className="pt-5">
                {canBuy && (
                  <Button
                    variant={recommended ? "default" : "outline"}
                    className="h-10 w-full"
                    onClick={() => onChoose?.(plan, cycle)}
                  >
                    Choose {plan.name}
                  </Button>
                )}
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
