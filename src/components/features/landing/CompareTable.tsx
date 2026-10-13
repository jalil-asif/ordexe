"use client";

import * as React from "react";
import { Check, Minus, Info } from "lucide-react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";
import {
  SUBSCRIPTION_FEATURES,
  SUBSCRIPTION_PLANS,
} from "@/data/subscription-plans";
import {
  getComparisonValue,
  groupFeaturesByCategory,
} from "@/lib/subscription";

const FEATURE_GROUPS = groupFeaturesByCategory(SUBSCRIPTION_FEATURES);
const COLUMN_COUNT = SUBSCRIPTION_PLANS.length + 1;

export function CompareTable() {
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
                  {SUBSCRIPTION_PLANS.map((plan) => (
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
                        colSpan={COLUMN_COUNT}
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
                            </span>
                            {feature.description && (
                              <Tooltip>
                                <TooltipTrigger asChild>
                                  <Info className="h-4 w-4 text-muted-foreground/40 hover:text-foreground transition-colors cursor-help" />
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

                        {SUBSCRIPTION_PLANS.map((plan) => (
                          <TableCell
                            key={plan.key}
                            className={cn(
                              "py-4 text-center align-middle",
                              plan.isPopular && "bg-primary/5",
                            )}
                          >
                            <ComparisonValue
                              value={getComparisonValue(
                                feature,
                                plan.features[feature.key],
                              )}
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

function ComparisonValue({ value }: { value: string | boolean }) {
  if (typeof value === "string") {
    return <span className="text-sm font-medium text-foreground">{value}</span>;
  }

  return value ? (
    <Check aria-label="Included" className="h-5 w-5 mx-auto text-emerald-500" />
  ) : (
    <Minus
      aria-label="Not included"
      className="h-5 w-5 mx-auto text-muted-foreground/30"
    />
  );
}
