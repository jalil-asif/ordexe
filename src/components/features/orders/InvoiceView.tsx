"use client";

import { format } from "date-fns";
import { ORDER_STATUS, PAYMENT_STATUS, type Order, type OrderItem } from "@/types/order";
import Image from "next/image";

import { useRouter } from "next/navigation";

import {
  Edit,
  Printer,
  Download,
  Store as StoreIcon,
  CreditCard,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Card, CardContent } from "@/components/ui/card";
import { getCurrencySymbol } from "@/lib/utils";
import { useStorefrontPath } from "@/components/features/storefront/shared/StorefrontBaseProvider";

interface InvoiceViewProps {
  order: Order;
}

export function InvoiceView({ order }: InvoiceViewProps) {
  const sp = useStorefrontPath();
  const router = useRouter();
  const store = order.store;
  const storeLogo = store?.storeLogo;
  const currencySymbol = getCurrencySymbol(store?.meta?.currency);

  return (
    <Card className="max-w-xl mx-auto">
      <CardContent>
        {/* Top Header: Badges & Actions */}
        <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
          {/* Badges */}
          <div className="flex flex-wrap items-center gap-2">
            {order.status === ORDER_STATUS.CONFIRMED && (
              <Badge variant="warning">{order.status}</Badge>
            )}
            {order.paymentStatus === PAYMENT_STATUS.PAID && (
              <Badge variant="success" className="flex items-center gap-1">
                <CreditCard />
                {order.paymentStatus}
              </Badge>
            )}
          </div>

          {/* Action Icons */}
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="icon"
              onClick={() =>
                router.push(
                  `/admin/stores/${order.storeId}/orders/${order.id}/edit`,
                )
              }
              title="Edit Order"
            >
              <Edit className="size-4" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => window.print()}
              title="Print Invoice"
            >
              <Printer className="size-4" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => window.print()}
              title="Download Invoice"
            >
              <Download className="size-4" />
            </Button>
            {store?.slug && (
              <Button
                variant="ghost"
                size="icon"
                onClick={() => router.push(sp())}
                title="Go to Store"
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
            <p className="text-sm text-muted-foreground">
              take.app/{store?.slug || "store"}
            </p>
            {(store?.phone || order.customerPhone) && (
              <p className="text-sm text-muted-foreground">
                {store?.phone || order.customerPhone}
              </p>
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
          {order.items?.map((item: OrderItem) => (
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
                {currencySymbol}{Number(item.totalPrice).toFixed(2)}
              </div>
            </div>
          ))}
        </div>

        <Separator className="mb-4" />

        {/* Totals */}
        <div className="space-y-3 text-sm mb-4">
          <div className="flex justify-between text-muted-foreground">
            <span>
              Items total (
              {order.items?.reduce((acc, item) => acc + item.quantity, 0) || 0})
            </span>
            <span>{currencySymbol}{Number(order.subtotal).toFixed(2)}</span>
          </div>

          <Separator />

          <div className="flex justify-between font-semibold text-foreground">
            <span>Subtotal</span>
            <span>{currencySymbol}{Number(order.subtotal).toFixed(2)}</span>
          </div>
        </div>

        <div className="border-t border-dashed border-border my-4" />

        <div className="flex justify-between text-base font-semibold text-foreground mb-8">
          <span>Total</span>
          <span>{currencySymbol}{Number(order.total).toFixed(2)}</span>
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
        </div>
      </CardContent>
    </Card>
  );
}
