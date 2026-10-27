"use client";

import Link from "next/link";
import { formatDistanceToNow } from "date-fns";
import { ArrowUpRight, ShoppingBag } from "lucide-react";
import { Badge } from "@ordexe/ui/components/badge";
import { Button } from "@ordexe/ui/components/button";
import { Card, CardAction, CardContent, CardHeader, CardTitle } from "@ordexe/ui/components/card";
import { formatMoney } from "@ordexe/shared/lib/format";
import { ORDER_STATUS_COLORS, PAYMENT_STATUS_COLORS } from "@ordexe/shared/types/order";
import type { DashboardData } from "@/types/dashboard";
import { statusLabel } from "./dashboard-format";

export function RecentOrdersCard({
  storeId,
  data,
}: {
  storeId: string;
  data: DashboardData;
}) {
  const base = `/admin/stores/${storeId}/orders`;

  return (
    <Card className="md:col-span-2 gap-4">
      <CardHeader>
        <CardTitle>Recent orders</CardTitle>
        <CardAction>
          <Button
            variant="ghost"
            size="sm"
            asChild
            className="gap-1.5 text-xs font-semibold hover:bg-primary/10 hover:text-primary"
          >
            <Link href={base}>
              View all
              <ArrowUpRight className="size-3.5" />
            </Link>
          </Button>
        </CardAction>
      </CardHeader>
      <CardContent>
        {data.recentOrders.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-10 text-center">
            <div className="mb-3 flex size-12 items-center justify-center rounded-2xl bg-muted/60 text-muted-foreground">
              <ShoppingBag className="size-5" />
            </div>
            <p className="text-sm font-medium text-foreground">No orders yet</p>
            <p className="mt-1 max-w-xs text-xs text-muted-foreground">
              Orders from your store, and ones you create here, appear in
              this list.
            </p>
          </div>
        ) : (
          <ul className="-mx-2 divide-y divide-border">
            {data.recentOrders.map((order) => (
              <li key={order.id}>
                <Link
                  href={`${base}/${order.id}`}
                  className="flex items-center justify-between gap-3 rounded-lg px-2 py-3 hover:bg-muted/50 transition-colors"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-foreground">
                      #{order.orderNumber.replace("ORD-", "")} ·{" "}
                      {order.customerName}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {formatDistanceToNow(new Date(order.createdAt), {
                        addSuffix: true,
                      })}
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    <Badge
                      variant={ORDER_STATUS_COLORS[order.status] ?? "outline"}
                      className="hidden sm:inline-flex text-[10px]"
                    >
                      {statusLabel(order.status)}
                    </Badge>
                    <Badge
                      variant={PAYMENT_STATUS_COLORS[order.paymentStatus] ?? "outline"}
                      className="hidden sm:inline-flex text-[10px]"
                    >
                      {statusLabel(order.paymentStatus)}
                    </Badge>
                    <span className="w-20 text-right text-sm font-semibold tabular-nums">
                      {formatMoney(order.total, data.currency)}
                    </span>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}
