"use client";

import { useRouter } from "next/navigation";
import { format } from "date-fns";
import {
  ArrowLeft,
  MessageCircle,
  Copy,
  ChevronRight,
  User,
  ChevronDown,
  FileText,
  MoreHorizontal,
} from "lucide-react";
import { Button } from "@ordexe/ui/components/button";
import {
  useOrder,
  useUpdateOrderStatus,
  useUpdatePaymentStatus,
} from "@/hooks/use-orders";
import { useStore } from "@/hooks/use-stores";
import { getCurrencySymbol } from "@ordexe/shared/lib/format";
import { getStorefrontUrl } from "@ordexe/shared/lib/storefront-url";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@ordexe/ui/components/dropdown-menu";
import {
  Card,
  CardHeader,
  CardTitle,
  CardAction,
  CardContent,
} from "@ordexe/ui/components/card";
import {
  ORDER_STATUS,
  PAYMENT_STATUS,
  ORDER_STATUS_COLORS,
  PAYMENT_STATUS_COLORS,
  DEFAULT_PAYMENT_METHOD,
  PAYMENT_METHOD_LABELS,
  type OrderStatus,
  type PaymentStatus,
  type OrderItem,
} from "@ordexe/shared/types/order";
import Image from "next/image";
import { toast } from "sonner";
import { whatsAppLink } from "@ordexe/shared/lib/whatsapp";

const ORDER_STATUSES: OrderStatus[] = Object.values(ORDER_STATUS);

const PAYMENT_STATUSES: PaymentStatus[] = Object.values(PAYMENT_STATUS);

interface OrderDetailViewProps {
  storeId: string;
  orderId: string;
}

export function OrderDetailView({ storeId, orderId }: OrderDetailViewProps) {
  const router = useRouter();
  const { store } = useStore(storeId);
  const currencySymbol = getCurrencySymbol(store?.meta?.currency);
  const { data: order, isLoading, isError } = useOrder(storeId, orderId);
  const updateOrderStatus = useUpdateOrderStatus(storeId, orderId);
  const updatePaymentStatus = useUpdatePaymentStatus(storeId, orderId);

  if (isLoading) {
    return (
      <div className="p-12 text-center text-sm font-medium text-muted-foreground animate-pulse">
        Loading order details...
      </div>
    );
  }

  if (isError || !order) {
    return (
      <div className="p-12 text-center text-sm font-medium text-destructive">
        Failed to load order.
      </div>
    );
  }

  // The same text the storefront sends to the store when the order is placed.
  const orderMessage =
    order.whatsappMessage ||
    [
      `Order: ${order.orderNumber}`,
      `Customer: ${order.customerName}`,
      order.customerAddress ? `Address: ${order.customerAddress}` : null,
      `Total: ${currencySymbol}${order.total}`,
    ]
      .filter(Boolean)
      .join("\n");

  const handleCopyDetails = async () => {
    try {
      await navigator.clipboard.writeText(orderMessage);
      toast.success("Order details copied");
    } catch {
      toast.error("Couldn't copy the order details");
    }
  };

  // Opens a chat with the customer, the order details ready to send.
  const handleOpenWhatsApp = () => {
    window.open(
      whatsAppLink(order.customerPhone, orderMessage),
      "_blank",
      "noopener,noreferrer",
    );
  };

  return (
    <div>
      <div className="flex flex-wrap justify-between gap-4 mb-4">
        <div className="mb-3">
          <div className="flex items-center gap-3">
            <Button
              onClick={() => router.back()}
              type="button"
              variant="ghost"
              size="icon"
              aria-label="Back to products"
            >
              <ArrowLeft className="size-4" />
            </Button>
            <h1 className="text-lg font-semibold">
              #{order.orderNumber.replace("ORD-", "")} : {order.customerName}
            </h1>
          </div>
          <p className="text-sm text-muted-foreground ml-12">
            {format(new Date(order.createdAt), "dd MMM yyyy HH:mm:ss")}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" className="size-10 rounded-lg">
                <MoreHorizontal className="w-4 h-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              {store && (
                <DropdownMenuItem
                  onClick={() =>
                    window.open(
                      getStorefrontUrl(store, `/orders/${order.id}`),
                      "_blank",
                    )
                  }
                >
                  <FileText className="w-4 h-4 mr-2" />
                  Invoice
                </DropdownMenuItem>
              )}
              <DropdownMenuItem onClick={handleOpenWhatsApp}>
                <MessageCircle className="w-4 h-4 mr-2" />
                Open WhatsApp
              </DropdownMenuItem>
              <DropdownMenuItem onClick={handleCopyDetails}>
                <Copy className="w-4 h-4 mr-2" />
                Copy details
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      <div className="lg:flex gap-6">
        <div className="space-y-6 w-full">
          <Card>
            <CardHeader>
              <CardTitle>Items</CardTitle>
              <CardAction>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button
                      variant={ORDER_STATUS_COLORS[order.status]}
                      size="sm"
                      className="capitalize"
                      disabled={updateOrderStatus.isPending}
                    >
                      {order.status.toLowerCase()}{" "}
                      <ChevronDown className="w-4 h-4 ml-1" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    {ORDER_STATUSES.map((status) => (
                      <DropdownMenuItem
                        key={status}
                        onClick={() => updateOrderStatus.mutate(status)}
                        className="capitalize"
                      >
                        {status.toLowerCase().replace("_", " ")}
                      </DropdownMenuItem>
                    ))}
                  </DropdownMenuContent>
                </DropdownMenu>
              </CardAction>
            </CardHeader>
            <CardContent>
              <div className="pb-4 mb-4 border-b border-border">
                {order.items?.map((item: OrderItem) => (
                  <div
                    key={item.id}
                    className="flex flex-col sm:flex-row sm:items-start gap-4"
                  >
                    <div className="flex gap-4 flex-1 min-w-0">
                      {item.productImage ? (
                        <Image
                          src={item.productImage}
                          width={40}
                          height={40}
                          alt={item.productName}
                          className="size-10 rounded"
                        />
                      ) : (
                        <div className="size-10 rounded bg-muted flex items-center justify-center">
                          <span className="text-xs text-muted-foreground">
                            {item.productName.charAt(0)}
                          </span>
                        </div>
                      )}
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-blue-500 hover:underline cursor-pointer truncate">
                          {item.productName}
                        </p>
                        <p className="text-sm text-muted-foreground mt-1">
                          {currencySymbol}
                          {Number(item.unitPrice).toFixed(2)} x {item.quantity}
                        </p>
                      </div>
                    </div>
                    <div className="font-medium sm:text-right shrink-0">
                      {currencySymbol}
                      {Number(item.totalPrice).toFixed(2)}
                    </div>
                  </div>
                ))}
              </div>

              <div className="flex flex-col space-y-3">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">
                    Items total ({order.items?.length || 0})
                  </span>
                  <span>
                    {currencySymbol}
                    {Number(order.subtotal).toFixed(2)}
                  </span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">Subtotal</span>
                  <span>
                    {currencySymbol}
                    {Number(order.subtotal).toFixed(2)}
                  </span>
                </div>
                <div className="flex items-center justify-between font-semibold pt-3 border-t border-border/50">
                  <span>Total</span>
                  <span>
                    {currencySymbol}
                    {Number(order.total).toFixed(2)}
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Payment Card */}
          <Card>
            <CardHeader>
              <CardTitle>Payment</CardTitle>
              <CardAction>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button
                      variant={PAYMENT_STATUS_COLORS[order.paymentStatus]}
                      size="sm"
                      className="capitalize"
                      disabled={updatePaymentStatus.isPending}
                    >
                      {order.paymentStatus.toLowerCase().replace("_", " ")}{" "}
                      <ChevronDown className="w-4 h-4 ml-1" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    {PAYMENT_STATUSES.map((status) => (
                      <DropdownMenuItem
                        key={status}
                        onClick={() => updatePaymentStatus.mutate(status)}
                        className="capitalize"
                      >
                        {status.toLowerCase().replace("_", " ")}
                      </DropdownMenuItem>
                    ))}
                  </DropdownMenuContent>
                </DropdownMenu>
              </CardAction>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">Method</span>
                  <span>
                    {PAYMENT_METHOD_LABELS[
                      order.paymentMethod ?? DEFAULT_PAYMENT_METHOD
                    ] ?? order.paymentMethod}
                  </span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">Order total</span>
                  <span>
                    {currencySymbol}
                    {Number(order.total).toFixed(2)}
                  </span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">Amount paid</span>
                  <span>
                    {currencySymbol}
                    {order.paymentStatus === PAYMENT_STATUS.PAID
                      ? Number(order.total).toFixed(2)
                      : "0.00"}
                  </span>
                </div>
                <div className="flex items-center justify-between font-semibold pt-3 border-t border-border/50">
                  <span>Amount due</span>
                  <span>
                    {currencySymbol}
                    {order.paymentStatus === PAYMENT_STATUS.PAID
                      ? "0.00"
                      : Number(order.total).toFixed(2)}
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Right Column */}
        <div className="space-y-6 min-w-80 max-lg:mt-6">
          {/* Customer Card */}
          <Card>
            <CardContent>
              <div
                className="flex items-center justify-between mb-6 cursor-pointer group"
                onClick={() => {
                  if (order.customer?.id)
                    router.push(
                      `/admin/stores/${storeId}/customers/${order.customer.id}`,
                    );
                }}
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-muted rounded-full flex items-center justify-center">
                    <User className="w-5 h-5 text-muted-foreground" />
                  </div>
                  <div>
                    <h3 className="font-semibold group-hover:underline text-blue-500">
                      {order.customerName}
                    </h3>
                    <p className="text-xs text-muted-foreground">
                      {order.customerPhone || "No phone"}
                    </p>
                  </div>
                </div>
                <ChevronRight className="w-5 h-5 text-muted-foreground" />
              </div>

              <div className="space-y-4">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Email</span>
                  <span>{order.customerEmail || "-"}</span>
                </div>
                <div className="flex justify-between gap-6 text-sm">
                  <span className="text-muted-foreground shrink-0">Address</span>
                  <span className="text-right whitespace-pre-line">
                    {order.customerAddress || "-"}
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Since</span>
                  <span>
                    {order.customer?.createdAt
                      ? format(
                          new Date(order.customer.createdAt),
                          "dd MMM yyyy HH:mm",
                        )
                      : "-"}
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Notes</span>
                  <span className="text-muted-foreground italic text-xs">
                    {order.note ?? "-"}
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
