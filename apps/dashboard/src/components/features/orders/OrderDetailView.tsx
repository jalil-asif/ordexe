"use client";

import { useRouter } from "next/navigation";
import moment from "moment";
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
import { Badge } from "@ordexe/ui/components/badge";
import { Button } from "@ordexe/ui/components/button";
import { useOrder, useUpdateOrderStatus } from "@/hooks/use-orders";
import { useStore } from "@/hooks/use-stores";
import { useCan } from "@/hooks/use-permissions";
import { useRedirectWhenMissing } from "@/hooks/use-redirect-when-missing";
import { formatMoney } from "@ordexe/shared/lib/format";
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
  ORDER_STATUS_COLORS,
  ORDER_STATUS_LABELS,
  type OrderStatus,
  type OrderItem,
} from "@ordexe/shared/types/order";
import { MediaImage } from "@ordexe/ui/components/media-image";
import { toast } from "sonner";
import { whatsAppLink } from "@ordexe/shared/lib/whatsapp";
import { LockedOrderCard } from "./LockedOrderCard";
import { Permission } from "@/lib/permissions";

const ORDER_STATUSES: OrderStatus[] = Object.values(ORDER_STATUS);

interface OrderDetailViewProps {
  storePublicId: string;
  orderPublicId: string;
}

export function OrderDetailView({ storePublicId, orderPublicId }: OrderDetailViewProps) {
  const router = useRouter();
  const { store } = useStore(storePublicId);
  const currency = store?.meta?.currency;
  const money = (amount: number | string) => formatMoney(amount, currency);
  const { data: order, isLoading, isError, error } = useOrder(storePublicId, orderPublicId);
  const updateOrderStatus = useUpdateOrderStatus(storePublicId, orderPublicId);
  const canUpdate = useCan(Permission.ORDERS_UPDATE);
  const notFound = useRedirectWhenMissing(error, `/admin/stores/${storePublicId}/orders`, "Order");

  if (isLoading) {
    return (
      <div className="p-12 text-center text-sm font-medium text-muted-foreground animate-pulse">
        Loading order details...
      </div>
    );
  }

  if (notFound) return null;

  if (isError || !order) {
    return (
      <div className="p-12 text-center text-sm font-medium text-destructive">
        Failed to load order.
      </div>
    );
  }

  if (order.locked) {
    return (
      <div className="space-y-4">
        <div className="flex items-center gap-3">
          <Button
            onClick={() => router.back()}
            type="button"
            variant="ghost"
            size="icon"
            aria-label="Back to orders"
          >
            <ArrowLeft className="size-4" />
          </Button>
          <div>
            <h1 className="text-lg font-semibold">
              #{order.orderNumber.replace("ORD-", "")} : {money(order.total)}
            </h1>
            <p className="text-sm text-muted-foreground">
              {moment(order.createdAt).format("DD MMM YYYY HH:mm:ss")}
            </p>
          </div>
        </div>
        <LockedOrderCard storePublicId={storePublicId} />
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
      `Total: ${money(order.total)}`,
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
            {moment(order.createdAt).format("DD MMM YYYY HH:mm:ss")}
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
                      getStorefrontUrl(store, `/orders/${order.publicId}`),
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
                {canUpdate ? (
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button
                        variant={ORDER_STATUS_COLORS[order.status]}
                        size="sm"
                        disabled={updateOrderStatus.isPending}
                      >
                        {ORDER_STATUS_LABELS[order.status]}{" "}
                        <ChevronDown className="w-4 h-4 ml-1" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      {ORDER_STATUSES.map((status) => (
                        <DropdownMenuItem
                          key={status}
                          onClick={() => updateOrderStatus.mutate(status)}
                        >
                          {ORDER_STATUS_LABELS[status]}
                        </DropdownMenuItem>
                      ))}
                    </DropdownMenuContent>
                  </DropdownMenu>
                ) : (
                  <Badge variant={ORDER_STATUS_COLORS[order.status]}>
                    {ORDER_STATUS_LABELS[order.status]}
                  </Badge>
                )}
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
                        <MediaImage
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
                        {item.variantName && (
                          <p className="text-sm text-foreground mt-0.5">
                            {item.variantName}
                          </p>
                        )}
                        <p className="text-sm text-muted-foreground mt-1">
                          {money(item.unitPrice)} x {item.quantity}
                        </p>
                      </div>
                    </div>
                    <div className="font-medium sm:text-right shrink-0">
                      {money(item.totalPrice)}
                    </div>
                  </div>
                ))}
              </div>

              <div className="flex flex-col space-y-3">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">
                    Subtotal ({order.items?.length || 0}{" "}
                    {order.items?.length === 1 ? "item" : "items"})
                  </span>
                  <span>{money(order.subtotal)}</span>
                </div>
                {Number(order.discountAmount) > 0 && (
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">
                      Discount{order.discountCode ? ` (${order.discountCode})` : ""}
                    </span>
                    <span>-{money(order.discountAmount)}</span>
                  </div>
                )}
                {(order.deliveryOptionName || Number(order.deliveryFee) > 0) && (
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">
                      {order.deliveryOptionName || "Delivery"}
                    </span>
                    <span>{money(order.deliveryFee)}</span>
                  </div>
                )}
                <div className="flex items-center justify-between font-semibold pt-3 border-t border-border/50">
                  <span>Total</span>
                  <span>{money(order.total)}</span>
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
                      `/admin/stores/${storePublicId}/customers/${order.customer.publicId}`,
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
                      ? moment(order.customer.createdAt).format("DD MMM YYYY HH:mm")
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
