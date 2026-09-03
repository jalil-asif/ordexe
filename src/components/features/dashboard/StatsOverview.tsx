"use client";

import React from "react";
import { TrendingUp, ShoppingBag, Users, ArrowUpRight } from "lucide-react";
import { useStore } from "@/hooks/use-stores";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { getCurrencySymbol } from "@/lib/utils";

interface StatsOverviewProps {
  storeId: string;
}

export function StatsOverview({ storeId }: StatsOverviewProps) {
  const { store, isLoading } = useStore(storeId);
  const currencySymbol = getCurrencySymbol(store?.meta?.currency);

  if (isLoading) {
    return (
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[1, 2, 3, 4].map((i) => (
          <Card key={i} className="p-5 space-y-3">
            <div className="flex items-center justify-between">
              <Skeleton className="h-4 w-24" />
              <Skeleton className="size-4 rounded" />
            </div>
            <Skeleton className="h-8 w-20" />
            <Skeleton className="h-3 w-36" />
          </Card>
        ))}
      </div>
    );
  }

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      <Card className="p-5 space-y-2 hover:border-primary/30 transition-all duration-200">
        <div className="flex items-center justify-between text-muted-foreground">
          <span className="text-xs font-semibold uppercase tracking-wider">
            Total Revenue
          </span>
          <div className="p-1.5 rounded-lg bg-primary/10 text-primary">
            <TrendingUp className="size-4" />
          </div>
        </div>
        <div className="flex items-baseline justify-between">
          <span className="text-2xl font-bold tracking-tight text-foreground">
            {currencySymbol}0.00
          </span>
          <Badge
            variant="outline"
            className="bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20 text-xs font-normal"
          >
            +0%
          </Badge>
        </div>
        <p className="text-xs text-muted-foreground">
          Compared to last 30 days
        </p>
      </Card>

      <Card className="p-5 space-y-2 hover:border-primary/30 transition-all duration-200">
        <div className="flex items-center justify-between text-muted-foreground">
          <span className="text-xs font-semibold uppercase tracking-wider">
            Total Orders
          </span>
          <div className="p-1.5 rounded-lg bg-primary/10 text-primary">
            <ShoppingBag className="size-4" />
          </div>
        </div>
        <div className="flex items-baseline justify-between">
          <span className="text-2xl font-bold tracking-tight text-foreground">
            0
          </span>
          <span className="text-xs text-muted-foreground">All time</span>
        </div>
        <p className="text-xs text-muted-foreground">
          Orders pending fulfillment: 0
        </p>
      </Card>

      <Card className="p-5 space-y-2 hover:border-primary/30 transition-all duration-200">
        <div className="flex items-center justify-between text-muted-foreground">
          <span className="text-xs font-semibold uppercase tracking-wider">
            Active Customers
          </span>
          <div className="p-1.5 rounded-lg bg-primary/10 text-primary">
            <Users className="size-4" />
          </div>
        </div>
        <div className="flex items-baseline justify-between">
          <span className="text-2xl font-bold tracking-tight text-foreground">
            0
          </span>
          <span className="text-xs text-muted-foreground">Unique</span>
        </div>
        <p className="text-xs text-muted-foreground">
          Acquired via Meta storefront
        </p>
      </Card>

      <Card className="p-5 space-y-2 hover:border-primary/30 transition-all duration-200">
        <div className="flex items-center justify-between text-muted-foreground">
          <span className="text-xs font-semibold uppercase tracking-wider">
            Conversion Rate
          </span>
          <div className="p-1.5 rounded-lg bg-primary/10 text-primary">
            <ArrowUpRight className="size-4" />
          </div>
        </div>
        <div className="flex items-baseline justify-between">
          <span className="text-2xl font-bold tracking-tight text-foreground">
            0.0%
          </span>
          <span className="text-xs text-muted-foreground">Average</span>
        </div>
        <p className="text-xs text-muted-foreground">
          Storefront visitors to checkout
        </p>
      </Card>
    </div>
  );
}
