import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@ordexe/ui/components/table";
import { Card } from "@ordexe/ui/components/card";
import { PackageOpen } from "lucide-react";
import { OrderSummaryItemQuantity } from "@ordexe/shared/types/order";

interface OrderSummaryItemsTableProps {
  items: OrderSummaryItemQuantity[];
  isLoading: boolean;
}

export function OrderSummaryItemsTable({
  items,
  isLoading,
}: OrderSummaryItemsTableProps) {
  return (
    <Card className="mb-6 gap-0 overflow-hidden rounded-xl py-0">
      <div className="px-4 py-3 sm:px-6 border-b border-border bg-card">
        <h3 className="text-base font-heading font-medium">Item quantity</h3>
      </div>
      {isLoading ? (
        <div className="p-6 space-y-4">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="flex items-center justify-between gap-4 py-3 border-b border-border/60 last:border-0"
            >
              <div className="h-4 w-32 bg-muted rounded animate-pulse" />
              <div className="h-4 w-16 bg-muted rounded animate-pulse" />
              <div className="h-4 w-8 bg-muted rounded animate-pulse" />
            </div>
          ))}
        </div>
      ) : items.length === 0 ? (
        <div className="flex flex-col items-center justify-center p-12 text-center">
          <div className="size-12 rounded-2xl bg-muted/60 flex items-center justify-center text-muted-foreground mb-3">
            <PackageOpen className="size-6" />
          </div>
          <h3 className="font-heading font-semibold text-base text-foreground">
            No items found
          </h3>
          <p className="text-xs sm:text-sm text-muted-foreground max-w-sm mt-1">
            No items found for this period.
          </p>
        </div>
      ) : (
        <Table>
          <TableHeader className="bg-muted/30">
            <TableRow className="border-border hover:bg-transparent">
              <TableHead className="w-1/2 font-heading font-semibold text-xs text-muted-foreground h-auto py-2.5 px-4">
                Item
              </TableHead>
              <TableHead className="font-heading font-semibold text-xs text-muted-foreground h-auto py-2.5 px-4">
                SKU
              </TableHead>
              <TableHead className="text-right font-heading font-semibold text-xs text-muted-foreground h-auto py-2.5 px-4">
                Quantity
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {items.map((item, idx) => (
              <TableRow
                key={`${item.productName}-${item.variantName}-${idx}`}
                className="border-border/60 transition-colors hover:bg-muted/40 group"
              >
                <TableCell className="font-medium py-2 px-4 text-sm">
                  {item.productName}
                  {item.variantName && (
                    <span className="ml-2 text-xs text-muted-foreground font-normal">
                      ({item.variantName})
                    </span>
                  )}
                </TableCell>
                <TableCell className="text-muted-foreground py-2 px-4 text-sm">
                  {item.sku || "—"}
                </TableCell>
                <TableCell className="text-right font-medium py-2 px-4 text-sm">
                  {item.totalQuantity}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}
    </Card>
  );
}
