"use client";

import React from "react";
import Link from "next/link";
import { ShoppingBag, ArrowUpRight } from "lucide-react";
import { useStore } from "@/hooks/use-stores";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

interface RecentOrdersWidgetProps {
  storeId: string;
}

export function RecentOrdersWidget({ storeId }: RecentOrdersWidgetProps) {
  const { store, isLoading } = useStore(storeId);

  if (isLoading) {
    return (
      <Card className="md:col-span-2 p-6 flex flex-col justify-between min-h-[320px] space-y-4">
        <div className="space-y-2">
          <Skeleton className="h-6 w-36" />
          <Skeleton className="h-4 w-64" />
        </div>
        <div className="flex flex-col items-center justify-center py-12 space-y-3">
          <Skeleton className="size-12 rounded-full" />
          <Skeleton className="h-5 w-40" />
          <Skeleton className="h-4 w-72" />
        </div>
        <div className="border-t border-border pt-4 flex justify-end">
          <Skeleton className="h-8 w-28" />
        </div>
      </Card>
    );
  }

  return (
    <Card className="md:col-span-2 p-6 flex flex-col justify-between min-h-[320px] border border-border">
      <div>
        <h3 className="font-semibold text-base tracking-tight text-foreground">
          Recent Orders
        </h3>
        <p className="text-sm text-muted-foreground mt-1">
          Live incoming orders for storefront{" "}
          <span className="font-medium text-card-foreground">
            {store?.name || storeId}
          </span>
          .
        </p>
      </div>

      <div className="flex flex-col items-center justify-center py-12 text-center">
        <div className="flex size-14 items-center justify-center rounded-2xl bg-muted/60 text-muted-foreground mb-3">
          <ShoppingBag className="size-6" />
        </div>
        <p className="text-sm font-medium text-foreground">No recent orders found</p>
        <p className="text-xs text-muted-foreground max-w-xs mt-1">
          When customers purchase items from your Meta storefront, they will
          appear right here.
        </p>
      </div>

      <div className="border-t border-border pt-4 flex justify-end">
        <Link href={`/admin/stores/${storeId}/orders`}>
          <Button
            variant="ghost"
            size="sm"
            className="gap-1.5 text-xs font-semibold cursor-pointer hover:bg-primary/10 hover:text-primary transition-all"
          >
            <span>View all orders</span>
            <ArrowUpRight className="size-3.5" />
          </Button>
        </Link>
      </div>
    </Card>
  );
}
