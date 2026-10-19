"use client";

import { format } from "date-fns";
import {
  ORDER_STATUS_COLORS,
  PAYMENT_METHOD_LABELS,
  PAYMENT_STATUS,
  PAYMENT_STATUS_COLORS,
  type PublicOrder,
} from "@/types/order";
import Image from "next/image";

import { useRouter } from "next/navigation";

import { Printer, Store as StoreIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Card, CardContent } from "@/components/ui/card";
import { formatMoney } from "@/lib/utils";
import { useStorefrontPath } from "@/components/features/storefront/shared/StorefrontBaseProvider";

interface InvoiceViewProps {
  order: PublicOrder;
}

/** "partially-paid" -> "Partially paid". */
function statusLabel(status: string): string {
  const text = status.replace(/-/g, " ");
  return text.charAt(0).toUpperCase() + text.slice(1);
}

export function InvoiceView({ order }: InvoiceViewProps) {
  const sp = useStorefrontPath();
  const router = useRouter();
  const store = order.store;
  const storeLogo = store?.storeLogo;
  const currency = store.currency ?? undefined;
  const money = (amount: number) => formatMoney(amount, currency);
  const itemCount = order.items.reduce((acc, item) => acc + item.quantity, 0);
  const discount = Number(order.discountAmount) || 0;
  const deliveryFee = Number(order.deliveryFee) || 0;

  return (
    <Card className="max-w-xl mx-auto">
      <CardContent>
        {/* Top Header: Badges & Actions */}
        <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
          {/* Badges */}
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant={ORDER_STATUS_COLORS[order.status] ?? "secondary"}>
              {statusLabel(order.status)}
            </Badge>
            <Badge
              variant={
                order.paymentStatus === PAYMENT_STATUS.UNPAID
                  ? "outline"
                  : (PAYMENT_STATUS_COLORS[order.paymentStatus] ?? "outline")
              }
            >
              {order.paymentStatus === PAYMENT_STATUS.UNPAID
                ? "Not paid yet"
                : statusLabel(order.paymentStatus)}
            </Badge>
          </div>

          {/* Actions */}
          <div className="flex items-center gap-2 print:hidden">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => window.print()}
              aria-label="Print invoice"
              title="Print invoice"
            >
              <Printer className="size-4" />
            </Button>
            {store?.slug && (
              <Button
                variant="ghost"
                size="icon"
                onClick={() => router.push(sp())}
                aria-label="Back to the store"
                title="Back to the store"
              >
                <StoreIcon className="size-4" />
              </Button>
            )}
          </div>
        </div>

        {/* Store Info */}
        <div className="flex items-center gap-4 mb-8">
          {storeLogo ? (
            <Image
              src={storeLogo}
              alt={store?.name || "Store Logo"}
              width={64}
              height={64}
              className="size-16 rounded-full object-cover shadow-sm ring-1 ring-border"
            />
          ) : (
            <div className="size-16 rounded-full bg-muted flex items-center justify-center font-bold text-xl text-muted-foreground ring-1 ring-border shadow-sm">
              {store?.name?.charAt(0) || "S"}
            </div>
          )}
          <div>
            <h2 className="text-xl font-semibold text-foreground">
              {store?.name || "Store"}
            </h2>
            {store?.phone && (
              <p className="text-sm text-muted-foreground">{store.phone}</p>
            )}
          </div>
        </div>

        {/* Order Info */}
        <div className="grid grid-cols-[100px_1fr] gap-y-2 mb-8 text-sm">
          <div className="text-muted-foreground">Invoice No</div>
          <div className="font-medium text-foreground">
            #{order.orderNumber.replace("ORD-", "")}
          </div>
          <div className="text-muted-foreground">Order date</div>
          <div className="font-medium text-foreground">
            {format(new Date(order.createdAt), "dd MMM yyyy HH:mm")}
          </div>
        </div>

        <Separator className="mb-6" />

        {/* Items */}
        <h3 className="font-semibold text-foreground text-base mb-4">Items</h3>
        <div className="space-y-4 mb-6">
          {order.items.map((item) => (
            <div
              key={item.id}
              className="flex justify-between items-start gap-4 text-sm"
            >
              <div className="flex gap-4">
                <span className="font-medium text-foreground mt-0.5">
                  {item.quantity}x
                </span>
                <div>
                  <p className="font-medium text-foreground">
                    {item.productName}
                  </p>
                  {item.variantName && (
                    <span className="inline-flex items-center justify-center mt-1 px-1.5 py-0.5 border border-border rounded text-[11px] font-medium text-muted-foreground bg-muted/50">
                      {item.variantName}
                    </span>
                  )}
                </div>
              </div>
              <div className="font-medium text-foreground mt-0.5 shrink-0">
                {money(Number(item.totalPrice))}
              </div>
            </div>
          ))}
        </div>

        <Separator className="mb-4" />

        {/* Totals */}
        <div className="space-y-3 text-sm mb-4">
          <div className="flex justify-between text-muted-foreground">
            <span>
              Subtotal ({itemCount} {itemCount === 1 ? "item" : "items"})
            </span>
            <span>{money(Number(order.subtotal))}</span>
          </div>
          {discount > 0 && (
            <div className="flex justify-between text-emerald-600">
              <span>
                Discount{order.discountCode ? ` (${order.discountCode})` : ""}
              </span>
              <span>-{money(discount)}</span>
            </div>
          )}
          {order.deliveryOptionName && (
            <div className="flex justify-between text-muted-foreground">
              <span>{order.deliveryOptionName}</span>
              <span>{deliveryFee === 0 ? "Free" : money(deliveryFee)}</span>
            </div>
          )}
        </div>

        <div className="border-t border-dashed border-border my-4" />

        <div className="flex justify-between text-base font-semibold text-foreground mb-8">
          <span>Total</span>
          <span>{money(Number(order.total))}</span>
        </div>

        <Separator className="mb-6" />

        {/* Customer Info */}
        <h3 className="font-semibold text-foreground text-base mb-4">
          Order Details
        </h3>
        <div className="text-sm">
          <div className="text-muted-foreground mb-1">Customer</div>
          <div className="font-medium text-foreground">
            {order.customerName}{" "}
            {order.customerPhone && `/ ${order.customerPhone}`}
          </div>
          {order.customerAddress && (
            <>
              <div className="text-muted-foreground mt-4 mb-1">
                Delivery address
              </div>
              <div className="font-medium text-foreground whitespace-pre-line">
                {order.customerAddress}
              </div>
            </>
          )}
          <div className="text-muted-foreground mt-4 mb-1">Payment</div>
          <div className="font-medium text-foreground">
            {PAYMENT_METHOD_LABELS[order.paymentMethod] ?? "Cash on delivery"}
          </div>
          {order.store.paymentInstructions && (
            <div className="text-muted-foreground whitespace-pre-line mt-1">
              {order.store.paymentInstructions}
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
