import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { PackageOpen } from "lucide-react";
import {
  OrderSummaryOrder,
  OrderSummaryTotals,
  OrderStatus,
  PaymentStatus,
} from "@/types/order";
import { format } from "date-fns";
import Link from "next/link";
import { useStore } from "@/hooks/use-stores";
import { getCurrencySymbol } from "@/lib/utils";

interface OrderSummaryOrdersTableProps {
  storeId: string;
  orders: OrderSummaryOrder[];
  totals?: OrderSummaryTotals;
  isLoading: boolean;
}

function getStatusColor(status: OrderStatus) {
  switch (status) {
    case "completed":
    case "delivered":
      return "success";
    case "pending":
    case "processing":
      return "warning";
    case "cancelled":
    case "refunded":
      return "destructive";
    default:
      return "secondary";
  }
}

function getPaymentStatusColor(status: PaymentStatus) {
  switch (status) {
    case "paid":
      return "success";
    case "unpaid":
      return "destructive";
    case "partially-paid":
      return "warning";
    case "refunded":
      return "secondary";
    default:
      return "secondary";
  }
}

export function OrderSummaryOrdersTable({
  storeId,
  orders,
  totals,
  isLoading,
}: OrderSummaryOrdersTableProps) {
  const { store } = useStore(storeId);
  const currencySymbol = getCurrencySymbol(store?.meta?.currency);

  return (
    <Card className="overflow-hidden py-0 gap-0 rounded-xl">
      <div className="px-4 py-3 sm:px-6 border-b border-border bg-card">
        <h3 className="text-base font-heading font-medium">Orders</h3>
      </div>
      {isLoading ? (
        <div className="p-6 space-y-4">
          {[1, 2, 3, 4].map((i) => (
            <div
              key={i}
              className="flex items-center justify-between gap-4 py-3 border-b border-border/60 last:border-0"
            >
              <div className="h-4 w-16 bg-muted rounded animate-pulse" />
              <div className="h-4 w-24 bg-muted rounded animate-pulse" />
              <div className="h-4 w-32 bg-muted rounded animate-pulse" />
              <div className="h-4 w-20 bg-muted rounded animate-pulse" />
            </div>
          ))}
        </div>
      ) : orders.length === 0 ? (
        <div className="flex flex-col items-center justify-center p-12 text-center">
          <div className="size-12 rounded-2xl bg-muted/60 flex items-center justify-center text-muted-foreground mb-3">
            <PackageOpen className="size-6" />
          </div>
          <h3 className="font-heading font-semibold text-base text-foreground">
            No orders found
          </h3>
          <p className="text-xs sm:text-sm text-muted-foreground max-w-sm mt-1">
            No orders found for this period.
          </p>
        </div>
      ) : (
        <Table>
          <TableHeader className="bg-muted/30">
            <TableRow className="border-border hover:bg-transparent">
              <TableHead className="font-heading font-semibold text-xs text-muted-foreground h-auto py-2.5 px-4">
                Order
              </TableHead>
              <TableHead className="font-heading font-semibold text-xs text-muted-foreground h-auto py-2.5 px-4">
                Date
              </TableHead>
              <TableHead className="font-heading font-semibold text-xs text-muted-foreground h-auto py-2.5 px-4">
                Customer
              </TableHead>
              <TableHead className="font-heading font-semibold text-xs text-muted-foreground h-auto py-2.5 px-4">
                Delivery
              </TableHead>
              <TableHead className="text-right font-heading font-semibold text-xs text-muted-foreground h-auto py-2.5 px-4">
                Total amount
              </TableHead>
              <TableHead className="font-heading font-semibold text-xs text-muted-foreground h-auto py-2.5 px-4">
                Order status
              </TableHead>
              <TableHead className="font-heading font-semibold text-xs text-muted-foreground h-auto py-2.5 px-4">
                Payment status
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {orders.map((order) => (
              <TableRow
                key={order.id}
                className="border-border/60 transition-colors hover:bg-muted/40 group"
              >
                <TableCell className="py-2 px-4 text-sm">
                  <Link
                    href={`/admin/stores/${storeId}/orders/${order.id}`}
                    className="font-medium text-primary hover:underline"
                  >
                    {order.orderNumber}
                  </Link>
                </TableCell>
                <TableCell className="text-muted-foreground whitespace-nowrap py-2 px-4 text-sm">
                  {format(new Date(order.createdAt), "MMM d, yyyy")}
                </TableCell>
                <TableCell className="py-2 px-4 text-sm">
                  <div className="font-medium">{order.customerName}</div>
                  {order.customerPhone && (
                    <div className="text-xs text-muted-foreground">
                      {order.customerPhone}
                    </div>
                  )}
                </TableCell>
                <TableCell className="text-muted-foreground py-2 px-4 text-sm">
                  {order.deliveryOptionName || "—"}
                </TableCell>
                <TableCell className="text-right font-medium py-2 px-4 text-sm">
                  {currencySymbol}{Number(order.total || 0).toFixed(2)}
                </TableCell>
                <TableCell className="py-2 px-4">
                  <Badge
                    variant={getStatusColor(order.status)}
                    className="capitalize px-2 py-0 text-[11px]"
                  >
                    {order.status}
                  </Badge>
                </TableCell>
                <TableCell className="py-2 px-4">
                  <Badge
                    variant={getPaymentStatusColor(order.paymentStatus)}
                    className="capitalize px-2 py-0 text-[11px]"
                  >
                    {order.paymentStatus.replace("-", " ")}
                  </Badge>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}

      {totals && (
        <div className="bg-muted/30 p-3 sm:px-6 border-t border-border">
          <div className="flex flex-wrap items-center gap-4 text-xs">
            <div>
              <span className="text-muted-foreground mr-1">Orders:</span>
              <span className="font-semibold">{totals.orderCount}</span>
            </div>
            <div>
              <span className="text-muted-foreground mr-1">Total items:</span>
              <span className="font-semibold">{totals.totalItems}</span>
            </div>
            <div>
              <span className="text-muted-foreground mr-1">Total amount:</span>
              <span className="font-semibold">
                {currencySymbol}{Number(totals.totalAmount || 0).toFixed(2)}
              </span>
            </div>
            <div>
              <span className="text-muted-foreground mr-1">
                Total delivery fee:
              </span>
              <span className="font-semibold">
                {currencySymbol}{Number(totals.totalDeliveryFee || 0).toFixed(2)}
              </span>
            </div>
          </div>
        </div>
      )}
    </Card>
  );
}
