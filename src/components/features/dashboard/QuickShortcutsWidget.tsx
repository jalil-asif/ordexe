"use client";

import React from "react";
import Link from "next/link";
import { ShoppingBag, CreditCard, ArrowUpRight } from "lucide-react";
import { useStore } from "@/hooks/use-stores";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

interface QuickShortcutsWidgetProps {
  storeId: string;
}

export function QuickShortcutsWidget({ storeId }: QuickShortcutsWidgetProps) {
  const { isLoading } = useStore(storeId);

  if (isLoading) {
    return (
      <Card className="p-6 space-y-6 flex flex-col justify-between">
        <div className="space-y-4">
          <div className="space-y-2">
            <Skeleton className="h-6 w-36" />
            <Skeleton className="h-4 w-48" />
          </div>
          <div className="space-y-3">
            <Skeleton className="h-14 rounded-lg" />
            <Skeleton className="h-14 rounded-lg" />
          </div>
        </div>
      </Card>
    );
  }

  return (
    <Card className="p-6 space-y-6 flex flex-col justify-between">
      <div className="space-y-4">
        <div>
          <h3 className="font-semibold text-base tracking-tight text-foreground">
            Quick Shortcuts
          </h3>
          <p className="text-sm text-muted-foreground mt-1">
            Manage critical storefront operations.
          </p>
        </div>

        <div className="space-y-2.5">
          <Link
            href={`/admin/stores/${storeId}/orders`}
            className="block group"
          >
            <div className="p-3.5 rounded-xl border border-border hover:border-primary/40 hover:bg-primary/5 transition-all flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-primary/10 text-primary group-hover:scale-105 transition-transform">
                  <ShoppingBag className="size-4" />
                </div>
                <div>
                  <span className="text-sm font-semibold text-foreground block">
                    Order Management
                  </span>
                  <span className="text-xs text-muted-foreground">
                    Fulfill pending customer orders
                  </span>
                </div>
              </div>
              <ArrowUpRight className="size-4 text-muted-foreground group-hover:text-primary group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all" />
            </div>
          </Link>

          <Link
            href={`/admin/stores/${storeId}/payments`}
            className="block group"
          >
            <div className="p-3.5 rounded-xl border border-border hover:border-primary/40 hover:bg-primary/5 transition-all flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-primary/10 text-primary group-hover:scale-105 transition-transform">
                  <CreditCard className="size-4" />
                </div>
                <div>
                  <span className="text-sm font-semibold text-foreground block">
                    Payment Gateways
                  </span>
                  <span className="text-xs text-muted-foreground">
                    Configure bKash, Nagad & Cards
                  </span>
                </div>
              </div>
              <ArrowUpRight className="size-4 text-muted-foreground group-hover:text-primary group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all" />
            </div>
          </Link>
        </div>
      </div>
    </Card>
  );
}
