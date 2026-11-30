"use client";

import * as React from "react";
import { Info } from "lucide-react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@ordexe/ui/components/table";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@ordexe/ui/components/tooltip";
import { cn } from "@ordexe/ui/lib/utils";
import { ComparisonValue } from "./ComparisonValue";
import { ComingSoonBadge } from "@/components/common/coming-soon-badge";
import {
  SUBSCRIPTION_FEATURES,
} from "@/data/subscription-plans";
import { formatNumber } from "@ordexe/shared/lib/format";
import { groupFeaturesByCategory, isLimitConfig, isUnlimited } from "@/lib/subscription";
import { usePlans } from "@/hooks/use-plans";
import type { SubscriptionFeatureConfig } from "@/types/subscription";

/** A count feature shows its limit; a toggle shows a tick or a dash. */
function comparisonValue(config: SubscriptionFeatureConfig): string | boolean {
  if (!isLimitConfig(config)) return config.enabled;
  return isUnlimited(config.limit) ? "Unlimited" : formatNumber(config.limit);
}

const FEATURE_GROUPS = groupFeaturesByCategory(SUBSCRIPTION_FEATURES);

export function CompareTable() {
  const plans = usePlans();
  // The pricing cards above show while the plans load.
  if (!plans) return null;
  const columnCount = plans.length + 1;

  return (
    <section className="w-full py-12 md:py-16">
      <div className="mx-auto max-w-5xl px-4 md:px-8">
        <div className="text-center mb-12">
          <h2
            id="compare-plans"
            className="font-heading text-2xl sm:text-3xl font-medium"
          >
            Compare Plans
          </h2>
          <p className="mt-3 text-muted-foreground text-sm sm:text-base">
            Find the perfect plan tailored to your business needs.
          </p>
        </div>

        <TooltipProvider>
          <div className="rounded-2xl overflow-x-auto">
            <Table className="w-full min-w-150 border-0 shadow-none">
              <TableHeader>
                <TableRow className="hover:bg-transparent border-b-border/60">
                  <TableHead className="text-foreground font-semibold text-base py-5">
                    Features
                  </TableHead>
                  {plans.map((plan) => (
                    <TableHead
                      key={plan.key}
                      className={cn(
                        "w-[20%] text-center font-semibold text-base py-5",
                        plan.isPopular
                          ? "text-primary bg-primary/5"
                          : "text-foreground",
                      )}
                    >
                      {plan.name}
                    </TableHead>
                  ))}
                </TableRow>
              </TableHeader>
              <TableBody>
                {FEATURE_GROUPS.map(({ category, items }) => (
                  <React.Fragment key={category}>
                    <TableRow className="hover:bg-transparent bg-muted/30 border-b-border/60">
                      <TableCell
                        colSpan={columnCount}
                        className="font-semibold text-sm py-3 text-foreground sticky left-0"
                      >
                        {category}
                      </TableCell>
                    </TableRow>

                    {items.map((feature) => (
                      <TableRow
                        key={feature.key}
                        className="hover:bg-muted/30 transition-colors border-b-border/50 last:border-b-0"
                      >
                        <TableCell className="py-4">
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-medium text-muted-foreground">
                              {feature.name}
                              {feature.comingSoon && <ComingSoonBadge />}
                            </span>
                            {feature.description && (
                              <Tooltip>
                                <TooltipTrigger asChild>
                                  <button
                                    type="button"
                                    aria-label={`About ${feature.name}`}
                                    className="rounded-full text-muted-foreground/40 hover:text-foreground focus-visible:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring transition-colors cursor-help"
                                  >
                                    <Info className="h-4 w-4" />
                                  </button>
                                </TooltipTrigger>
                                <TooltipContent
                                  side="right"
                                  className="max-w-50 text-xs"
                                >
                                  <p>{feature.description}</p>
                                </TooltipContent>
                              </Tooltip>
                            )}
                          </div>
                        </TableCell>

                        {plans.map((plan) => (
                          <TableCell
                            key={plan.key}
                            className={cn(
                              "py-4 text-center align-middle",
                              plan.isPopular && "bg-primary/5",
                            )}
                          >
                            <ComparisonValue
                              value={comparisonValue(plan.features[feature.key])}
                            />
                          </TableCell>
                        ))}
                      </TableRow>
                    ))}
                  </React.Fragment>
                ))}
              </TableBody>
            </Table>
          </div>
        </TooltipProvider>
      </div>
    </section>
  );
}
