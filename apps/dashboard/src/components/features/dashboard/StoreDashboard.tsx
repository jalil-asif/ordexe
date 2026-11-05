"use client";

import { useState } from "react";
import { Card } from "@ordexe/ui/components/card";
import { Skeleton } from "@ordexe/ui/components/skeleton";
import { Tabs, TabsList, TabsTrigger } from "@ordexe/ui/components/tabs";
import { useDashboard } from "@/hooks/use-dashboard";
import { useStore } from "@/hooks/use-stores";
import { getStorefrontUrl } from "@ordexe/shared/lib/storefront-url";
import { cn } from "@ordexe/ui/lib/utils";
import { DASHBOARD_RANGES, type DashboardRange } from "@/types/dashboard";
import { AttentionRow } from "./AttentionRow";
import { DashboardKpis, DashboardKpisSkeleton } from "./DashboardKpis";
import { GettingStartedCard } from "./GettingStartedCard";
import { LowStockCard } from "./LowStockCard";
import { OpenOrdersCard } from "./OpenOrdersCard";
import { RecentOrdersCard } from "./RecentOrdersCard";
import { SalesChart } from "./SalesChart";
import { TopProductsCard } from "./TopProductsCard";

export function StoreDashboard({ storePublicId }: { storePublicId: string }) {
  const [days, setDays] = useState<DashboardRange>(30);
  const { data, isLoading, isError, isPlaceholderData, refetch } =
    useDashboard(storePublicId, days);
  const { store } = useStore(storePublicId);

  if (isLoading) return <DashboardSkeleton />;

  if (isError || !data) {
    return (
      <Card className="p-10 items-center text-center gap-3">
        <p className="text-sm font-medium text-destructive">
          Couldn&apos;t load the dashboard.
        </p>
        <button
          type="button"
          onClick={() => refetch()}
          className="text-sm font-medium text-primary hover:underline"
        >
          Try again
        </button>
      </Card>
    );
  }

  const firstOrderPending = data.recentOrders.length === 0;

  return (
    <div className="space-y-6">
      <AttentionRow storePublicId={storePublicId} data={data} />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-base font-semibold tracking-tight">Overview</h2>
        <Tabs
          value={String(days)}
          onValueChange={(v) => setDays(Number(v) as DashboardRange)}
        >
          <TabsList>
            {DASHBOARD_RANGES.map((range) => (
              <TabsTrigger key={range} value={String(range)}>
                {range} days
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>
      </div>

      <div
        className={cn(
          "space-y-6 transition-opacity",
          isPlaceholderData && "opacity-60",
        )}
      >
        <DashboardKpis data={data} />

        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          <SalesChart data={data} />
          <OpenOrdersCard storePublicId={storePublicId} data={data} />
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {firstOrderPending ? (
            <div className="md:col-span-2">
              <GettingStartedCard
                storePublicId={storePublicId}
                hasProducts={data.catalog.products > 0}
                storefrontUrl={store ? getStorefrontUrl(store) : null}
              />
            </div>
          ) : (
            <RecentOrdersCard storePublicId={storePublicId} data={data} />
          )}
          <div className="space-y-6">
            <TopProductsCard storePublicId={storePublicId} data={data} />
            <LowStockCard storePublicId={storePublicId} data={data} />
          </div>
        </div>
      </div>
    </div>
  );
}

function DashboardSkeleton() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <Skeleton className="h-5 w-24" />
        <Skeleton className="h-9 w-56 rounded-lg" />
      </div>
      <DashboardKpisSkeleton />
      <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
        <Skeleton className="h-72 rounded-2xl md:col-span-2" />
        <Skeleton className="h-72 rounded-2xl" />
      </div>
      <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
        <Skeleton className="h-80 rounded-2xl md:col-span-2" />
        <Skeleton className="h-80 rounded-2xl" />
      </div>
    </div>
  );
}
