"use client";

import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@ordexe/ui/components/card";
import { formatMoney } from "@ordexe/shared/lib/format";
import type { DashboardData } from "@/types/dashboard";

export function TopProductsCard({
  storePublicId,
  data,
}: {
  storePublicId: string;
  data: DashboardData;
}) {
  const top = data.topProducts;
  const max = Math.max(...top.map((p) => p.quantity), 1);

  return (
    <Card className="gap-4">
      <CardHeader>
        <CardTitle>Best sellers</CardTitle>
        <p className="text-sm text-muted-foreground">
          Last {data.days} days, by items sold
        </p>
      </CardHeader>
      <CardContent>
        {top.length === 0 ? (
          <p className="py-6 text-center text-sm text-muted-foreground">
            No products sold in this period.
          </p>
        ) : (
          <ol className="space-y-3">
            {top.map((product, i) => (
              <li key={product.productId}>
                <Link
                  href={`/admin/stores/${storePublicId}/products/${product.productId}`}
                  className="group block space-y-1.5"
                >
                  <div className="flex items-baseline justify-between gap-3 text-sm">
                    <span className="truncate font-medium text-foreground group-hover:text-primary transition-colors">
                      <span className="mr-2 text-muted-foreground tabular-nums">
                        {i + 1}
                      </span>
                      {product.productName}
                    </span>
                    <span className="shrink-0 text-xs text-muted-foreground tabular-nums">
                      {product.quantity} sold ·{" "}
                      {formatMoney(product.revenue, data.currency)}
                    </span>
                  </div>
                  <div className="h-1.5 rounded-full bg-muted overflow-hidden">
                    <div
                      className="h-full rounded-full bg-primary/70"
                      style={{ width: `${(product.quantity / max) * 100}%` }}
                    />
                  </div>
                </Link>
              </li>
            ))}
          </ol>
        )}
      </CardContent>
    </Card>
  );
}
