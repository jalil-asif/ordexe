"use client";

import type { LucideIcon } from "lucide-react";
import {
  ArrowDownRight,
  ArrowUpRight,
  Receipt,
  ShoppingBag,
  TrendingUp,
  UserPlus,
} from "lucide-react";
import { Card } from "@ordexe/ui/components/card";
import { Skeleton } from "@ordexe/ui/components/skeleton";
import { cn } from "@ordexe/ui/lib/utils";
import { formatMoney } from "@ordexe/shared/lib/format";
import type { DashboardData } from "@/types/dashboard";
import { percentChange } from "./dashboard-format";

interface KpiProps {
  label: string;
  value: string;
  icon: LucideIcon;
  current: number;
  previous: number;
  days: number;
  footnote?: string;
}

function Kpi({ label, value, icon: Icon, current, previous, days, footnote }: KpiProps) {
  const change = percentChange(current, previous);
  const up = change !== null && change >= 0;

  return (
    <Card className="p-5 gap-2">
      <div className="flex items-center justify-between text-muted-foreground">
        <span className="text-xs font-semibold uppercase tracking-wider">
          {label}
        </span>
        <div className="p-1.5 rounded-lg bg-primary/10 text-primary">
          <Icon className="size-4" />
        </div>
      </div>
      <div className="flex items-baseline justify-between gap-2">
        <span className="text-2xl font-bold tracking-tight text-foreground tabular-nums">
          {value}
        </span>
        {change !== null && (
          <span
            className={cn(
              "inline-flex items-center gap-0.5 rounded-md border px-1.5 py-0.5 text-xs font-medium tabular-nums",
              up
                ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20"
                : "bg-destructive/10 text-destructive border-destructive/20",
            )}
          >
            {up ? (
              <ArrowUpRight className="size-3" />
            ) : (
              <ArrowDownRight className="size-3" />
            )}
            {Math.abs(change)}%
          </span>
        )}
      </div>
      <p className="text-xs text-muted-foreground">
        {footnote ??
          (change === null
            ? previous === 0 && current > 0
              ? `None in the ${days} days before`
              : `Last ${days} days`
            : `vs the ${days} days before`)}
      </p>
    </Card>
  );
}

export function DashboardKpis({ data }: { data: DashboardData }) {
  const { current, previous, days, currency } = data;

  return (
    <div className="grid gap-4 grid-cols-2 lg:grid-cols-4">
      <Kpi
        label="Revenue"
        value={formatMoney(current.revenue, currency)}
        icon={TrendingUp}
        current={current.revenue}
        previous={previous.revenue}
        days={days}
      />
      <Kpi
        label="Orders"
        value={current.orders.toLocaleString("en-US")}
        icon={ShoppingBag}
        current={current.orders}
        previous={previous.orders}
        days={days}
      />
      <Kpi
        label="Average order"
        value={formatMoney(current.averageOrder, currency)}
        icon={Receipt}
        current={current.averageOrder}
        previous={previous.averageOrder}
        days={days}
      />
      <Kpi
        label="New customers"
        value={current.newCustomers.toLocaleString("en-US")}
        icon={UserPlus}
        current={current.newCustomers}
        previous={previous.newCustomers}
        days={days}
      />
    </div>
  );
}

export function DashboardKpisSkeleton() {
  return (
    <div className="grid gap-4 grid-cols-2 lg:grid-cols-4">
      {[1, 2, 3, 4].map((i) => (
        <Card key={i} className="p-5 gap-3">
          <div className="flex items-center justify-between">
            <Skeleton className="h-4 w-24" />
            <Skeleton className="size-7 rounded-lg" />
          </div>
          <Skeleton className="h-8 w-24" />
          <Skeleton className="h-3 w-32" />
        </Card>
      ))}
    </div>
  );
}
