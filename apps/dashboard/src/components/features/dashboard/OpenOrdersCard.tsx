"use client";

import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@ordexe/ui/components/card";
import { cn } from "@ordexe/ui/lib/utils";
import { formatNumber } from "@ordexe/shared/lib/format";
import { ORDER_STATUS, type OrderStatus } from "@ordexe/shared/types/order";
import type { DashboardData } from "@/types/dashboard";

const PIPELINE: { status: OrderStatus; label: string; dot: string }[] = [
  { status: ORDER_STATUS.PENDING, label: "Pending", dot: "bg-amber-500" },
  { status: ORDER_STATUS.CONFIRMED, label: "Confirmed", dot: "bg-sky-500" },
  { status: ORDER_STATUS.PROCESSING, label: "Processing", dot: "bg-violet-500" },
  { status: ORDER_STATUS.DELIVERING, label: "Delivering", dot: "bg-emerald-500" },
];

/** Orders still in progress, whenever they were placed, plus the plan cap. */
export function OpenOrdersCard({
  storePublicId,
  data,
}: {
  storePublicId: string;
  data: DashboardData;
}) {
  const open = PIPELINE.reduce(
    (sum, step) => sum + (data.openOrders[step.status] ?? 0),
    0,
  );
  const { used, limit, locked } = data.planOrders;
  const usedShare = limit ? Math.min(used / limit, 1) : 0;

  return (
    <Card className="gap-4">
      <CardHeader>
        <CardTitle>Open orders</CardTitle>
        <p className="text-sm text-muted-foreground">
          {open === 0
            ? "Nothing waiting on you."
            : `${open} ${open === 1 ? "order is" : "orders are"} not delivered yet.`}
        </p>
      </CardHeader>
      <CardContent className="space-y-1">
        {PIPELINE.map((step) => {
          const count = data.openOrders[step.status] ?? 0;
          return (
            <Link
              key={step.status}
              href={`/admin/stores/${storePublicId}/orders?status=${step.status}`}
              className="group flex items-center justify-between rounded-lg px-2 py-2 -mx-2 hover:bg-muted/60 transition-colors"
            >
              <span className="flex items-center gap-2.5 text-sm">
                <span className={cn("size-2 rounded-full", step.dot)} />
                {step.label}
              </span>
              <span className="flex items-center gap-1 text-sm font-semibold tabular-nums">
                {count}
                <ChevronRight className="size-3.5 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />
              </span>
            </Link>
          );
        })}

        <div className="mt-3 border-t border-border pt-4 space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span className="text-muted-foreground">Orders this month</span>
            <span className="font-medium tabular-nums">
              {formatNumber(used)}
              {limit !== null && ` / ${formatNumber(limit)}`}
            </span>
          </div>
          {limit !== null ? (
            <div className="h-1.5 rounded-full bg-muted overflow-hidden">
              <div
                className={cn(
                  "h-full rounded-full transition-all",
                  usedShare >= 0.9
                    ? "bg-destructive"
                    : usedShare >= 0.75
                      ? "bg-amber-500"
                      : "bg-primary",
                )}
                style={{ width: `${usedShare * 100}%` }}
              />
            </div>
          ) : (
            <p className="text-xs text-muted-foreground">
              No monthly limit on your plan.
            </p>
          )}
          {locked > 0 && (
            <p className="text-xs text-destructive">
              {formatNumber(locked)} {locked === 1 ? "order is" : "orders are"} locked until you upgrade.
            </p>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
