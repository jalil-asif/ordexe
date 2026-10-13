"use client";

import { useRouter } from "next/navigation";
import { format } from "date-fns";
import {
  ArrowLeft,
  Copy,
  MessageCircle,
  ChevronDown,
  MoreHorizontal,
  Plus,
  Trash2,
  Edit,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useCustomer } from "@/hooks/use-customers";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import { Badge } from "@/components/ui/badge";
import { Card, CardHeader, CardTitle, CardAction, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { ORDER_STATUS, PAYMENT_STATUS, type Order } from "@/types/order";
import { useStore } from "@/hooks/use-stores";
import { getCurrencySymbol } from "@/lib/utils";

interface CustomerDetailViewProps {
  storeId: string;
  customerId: string;
}

export function CustomerDetailView({
  storeId,
  customerId,
}: CustomerDetailViewProps) {
  const router = useRouter();
  const { store } = useStore(storeId);
  const currencySymbol = getCurrencySymbol(store?.meta?.currency);
  const {
    data: customer,
    isLoading,
    isError,
  } = useCustomer(storeId, customerId);

  if (isLoading) {
    return (
      <div className="p-12 text-center text-sm font-medium text-muted-foreground animate-pulse">
        Loading customer details...
      </div>
    );
  }

  if (isError || !customer) {
    return (
      <div className="p-12 text-center text-sm font-medium text-destructive">
        Failed to load customer.
      </div>
    );
  }

  const handleCopyDetails = () => {
    const details = `Name: ${customer.name}\nPhone: ${customer.phone || "N/A"}\nEmail: ${customer.email || "N/A"}\nReferral: ${customer.referralCode}`;
    navigator.clipboard.writeText(details);
  };

  const handleOpenWhatsApp = () => {
    if (customer.phone) {
      const cleanPhone = customer.phone.replace(/[^0-9]/g, "");
      window.open(`https://wa.me/${cleanPhone}`, "_blank");
    }
  };

  const averageOrderValue =
    customer.totalOrders > 0
      ? Number(customer.totalSpent) / customer.totalOrders
      : 0;

  return (
    <div>
      <div className="flex gap-4 justify-between mb-6">
        <div>
          <div className="flex items-center gap-3">
            <Button onClick={() => router.back()} variant="ghost" size="icon">
              <ArrowLeft />
            </Button>
            <h1 className="text-xl font-semibold tracking-tight truncate">
              {customer.name || "Anonymous Customer"}
            </h1>
          </div>
          <p className="text-sm text-muted-foreground mt-1 ml-10">
            {customer.lastOrderDate
              ? `Last order ${format(new Date(customer.lastOrderDate), "dd MMM yyyy")}`
              : "No orders yet"}
          </p>
        </div>

        <div className="flex items-center gap-2 pl-10 md:pl-0">
          <div className="hidden lg:flex items-center gap-2">
            <Button variant="outline" size="sm">
              Create order
            </Button>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" size="sm">
                  Message <ChevronDown className="ml-2 w-4 h-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem
                  onClick={handleOpenWhatsApp}
                  disabled={!customer.phone}
                >
                  <MessageCircle className="w-4 h-4 mr-2" />
                  Open WhatsApp
                </DropdownMenuItem>
                <DropdownMenuItem onClick={handleCopyDetails}>
                  <Copy className="w-4 h-4 mr-2" />
                  Copy details
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>

            <Button variant="destructive" size="sm">
              Delete
            </Button>
          </div>

          {/* Mobile Actions */}
          <div className="lg:hidden">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" size="icon" className="rounded-lg">
                  <MoreHorizontal className="w-4 h-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem>
                  <Plus className="w-4 h-4 mr-2" />
                  Create order
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={handleOpenWhatsApp}
                  disabled={!customer.phone}
                >
                  <MessageCircle className="w-4 h-4 mr-2" />
                  Open WhatsApp
                </DropdownMenuItem>
                <DropdownMenuItem onClick={handleCopyDetails}>
                  <Copy className="w-4 h-4 mr-2" />
                  Copy details
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem className="text-destructive focus:bg-destructive/10 focus:text-destructive">
                  <Trash2 className="w-4 h-4 mr-2" />
                  Delete
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </div>

      {/* Grid Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        {/* Left Column */}
        <div className="space-y-6 lg:col-span-3">
          {/* Analytics Card */}
          <Card>
            <CardContent>
              <div className="grid grid-cols-2 gap-4 sm:gap-6 mb-6">
                <div>
                  <p className="text-sm text-muted-foreground mb-1">Orders</p>
                  <p className="text-lg font-semibold">
                    {customer.totalOrders}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground mb-1">
                    Gross Orders
                  </p>
                  <p className="text-lg font-semibold">
                    {currencySymbol}{Number(customer.totalSpent).toFixed(2)}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground mb-1">Sales</p>
                  <p className="text-lg font-semibold">
                    {currencySymbol}{Number(customer.totalSpent).toFixed(2)}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground mb-1">
                    Average order value
                  </p>
                  <p className="text-lg font-semibold">
                    {currencySymbol}{averageOrderValue.toFixed(2)}
                  </p>
                </div>
                <div className="col-span-2">
                  <p className="text-sm text-muted-foreground mb-1">
                    Last order
                  </p>
                  <p className="text-lg font-semibold">
                    {customer.lastOrderDate
                      ? format(new Date(customer.lastOrderDate), "dd MMM yyyy")
                      : "-"}
                  </p>
                </div>
              </div>
              <Button variant="link" className="px-0">
                View analytics
              </Button>
            </CardContent>
          </Card>

          {/* Recent Orders */}
          <Card>
            <CardHeader>
              <CardTitle>Recent orders</CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              {customer.orders && customer.orders.length ? (
                <div className="divide-y divide-border">
                  {customer.orders.slice(0, 5).map((order: Order) => (
                    <div
                      key={order.id}
                      className="p-4 sm:px-6 sm:py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-muted/30 cursor-pointer"
                      onClick={() =>
                        router.push(
                          `/admin/stores/${storeId}/orders/${order.id}`,
                        )
                      }
                    >
                      <div>
                        <div className="flex flex-wrap items-center gap-2 mb-1">
                          <span className="font-medium text-blue-500">
                            #{order.orderNumber.replace("ORD-", "")}
                          </span>
                          <Badge
                            variant={
                              order.status === ORDER_STATUS.CONFIRMED
                                ? "warning"
                                : "secondary"
                            }
                            className="text-[10px] capitalize"
                          >
                            {order.status.toLowerCase().replace("_", " ")}
                          </Badge>
                          <Badge
                            variant={
                              order.paymentStatus === PAYMENT_STATUS.PAID
                                ? "success"
                                : "outline"
                            }
                            className="text-[10px] capitalize"
                          >
                            {order.paymentStatus
                              .toLowerCase()
                              .replace("_", " ")}
                          </Badge>
                          <Badge
                            variant="secondary"
                            className="text-[10px] capitalize"
                          >
                            Out for delivery
                          </Badge>
                        </div>
                        <p className="text-xs text-muted-foreground">
                          {format(
                            new Date(order.createdAt),
                            "dd MMM yyyy HH:mm",
                          )}
                        </p>
                      </div>
                      <div className="font-medium self-start sm:self-auto">
                        {currencySymbol}{Number(order.total).toFixed(2)}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <CardContent className="pt-6">
                  <p className="text-sm text-muted-foreground">
                    No orders found.
                  </p>
                </CardContent>
              )}
            </CardContent>
          </Card>

          {/* Activity */}
          <Card>
            <CardHeader>
              <CardTitle>Activity</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">No activity yet</p>
            </CardContent>
          </Card>
        </div>

        {/* Right Column */}
        <div className="space-y-6 lg:col-span-2">
          {/* Customer Info */}
          <Card>
            <CardHeader className="flex items-center justify-between">
              <CardTitle>Customer info</CardTitle>
              <CardAction>
                <Button variant="outline" size="icon" className="rounded-lg">
                  <Edit />
                </Button>
              </CardAction>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div>
                  <p className="text-sm font-medium mb-1">Phone</p>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-blue-500 hover:underline cursor-pointer">
                      {customer.phone || "-"}
                    </span>
                    {customer.phone && (
                      <button
                        onClick={() =>
                          navigator.clipboard.writeText(customer.phone!)
                        }
                        className="text-muted-foreground hover:text-foreground transition-colors p-1"
                      >
                        <Copy className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>

                <div>
                  <p className="text-sm font-medium mb-1">Referral code</p>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-blue-500 hover:underline cursor-pointer">
                      {customer.referralCode}
                    </span>
                    <button
                      onClick={() =>
                        navigator.clipboard.writeText(customer.referralCode)
                      }
                      className="text-muted-foreground hover:text-foreground transition-colors p-1"
                    >
                      <Copy className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div>
                  <p className="text-sm font-medium mb-2">Tags</p>
                  <Input />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Store Credit */}
          <Card>
            <CardHeader className="flex items-center justify-between">
              <CardTitle>Store credit</CardTitle>
              <CardAction>
                <Button variant="outline" size="icon" className="rounded-lg">
                  <Edit />
                </Button>
              </CardAction>
            </CardHeader>
            <CardContent>
              <div className="flex flex-col gap-2">
                <span className="text-xl font-bold">
                  {currencySymbol}{Number(customer.storeCredit || 0).toFixed(2)}
                </span>
                <Button
                  variant="link"
                  className="p-0 h-auto self-start text-blue-500"
                >
                  View details
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
