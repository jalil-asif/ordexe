"use client";

import Link from "next/link";
import { Badge } from "@ordexe/ui/components/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@ordexe/ui/components/card";
import type { DashboardData } from "@/types/dashboard";
import { LOW_STOCK_THRESHOLD } from "@ordexe/shared/types/product";

/** Tracked stock at LOW_STOCK_THRESHOLD or fewer; hidden when nothing is low. */
export function LowStockCard({
  storePublicId,
  data,
}: {
  storePublicId: string;
  data: DashboardData;
}) {
  const { count, items } = data.lowStock;
  if (count === 0) return null;

  return (
    <Card className="gap-4">
      <CardHeader>
        <CardTitle>Running low</CardTitle>
        <p className="text-sm text-muted-foreground">
          {count > items.length
            ? `Lowest ${items.length} of ${count} items`
            : `${LOW_STOCK_THRESHOLD} or fewer left`}
        </p>
      </CardHeader>
      <CardContent>
        <ul className="-mx-2 space-y-0.5">
          {items.map((item) => (
            <li key={`${item.productId}-${item.variantName ?? ""}`}>
              <Link
                href={`/admin/stores/${storePublicId}/products/${item.productId}`}
                className="flex items-center justify-between gap-3 rounded-lg px-2 py-2 hover:bg-muted/50 transition-colors"
              >
                <span className="min-w-0 truncate text-sm text-foreground">
                  {item.productName}
                  {item.variantName && (
                    <span className="text-muted-foreground">
                      {" "}
                      · {item.variantName}
                    </span>
                  )}
                </span>
                <Badge
                  variant={item.stock <= 0 ? "destructive" : "warning"}
                  className="shrink-0 text-[10px] tabular-nums"
                >
                  {item.stock <= 0 ? "Out of stock" : `${item.stock} left`}
                </Badge>
              </Link>
            </li>
          ))}
        </ul>
      </CardContent>
    </Card>
  );
}
