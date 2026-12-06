"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import moment from "moment";
import { toast } from "sonner";
import {
  ArrowLeft,
  ChevronDown,
  Copy,
  Mail,
  MessageCircle,
  MoreHorizontal,
  Pencil,
  Phone,
  Plus,
  Trash2,
} from "lucide-react";
import { Button } from "@ordexe/ui/components/button";
import { Badge } from "@ordexe/ui/components/badge";
import { Skeleton } from "@ordexe/ui/components/skeleton";
import {
  Card,
  CardAction,
  CardContent,
  CardHeader,
  CardTitle,
} from "@ordexe/ui/components/card";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@ordexe/ui/components/dropdown-menu";
import { useCustomer, useDeleteCustomer } from "@/hooks/use-customers";
import { useOrders } from "@/hooks/use-orders";
import { useStore } from "@/hooks/use-stores";
import { useRedirectWhenMissing } from "@/hooks/use-redirect-when-missing";
import { formatMoney } from "@ordexe/shared/lib/format";
import {
  ORDER_STATUS_COLORS,
} from "@ordexe/shared/types/order";
import { whatsAppLink } from "@ordexe/shared/lib/whatsapp";
import { Pager } from "@/components/common/Pager";
import { Can } from "@/components/guards/Access";
import { Permission } from "@/lib/permissions";

interface CustomerDetailViewProps {
  storePublicId: string;
  customerPublicId: string;
}

/** "partially-paid" -> "Partially paid". */
const statusLabel = (status: string) => {
  const text = status.replace(/[-_]/g, " ");
  return text.charAt(0).toUpperCase() + text.slice(1);
};

async function copyText(text: string, what: string) {
  try {
    await navigator.clipboard.writeText(text);
    toast.success(`${what} copied`);
  } catch {
    toast.error(`Couldn't copy the ${what.toLowerCase()}`);
  }
}

export function CustomerDetailView({
  storePublicId,
  customerPublicId,
}: CustomerDetailViewProps) {
  const router = useRouter();
  const { store } = useStore(storePublicId);
  const currency = store?.meta?.currency;
  const {
    data: customer,
    isLoading,
    isError,
    error,
  } = useCustomer(storePublicId, customerPublicId);
  const [page, setPage] = useState(1);
  const { data: orders, isLoading: isOrdersLoading } = useOrders(storePublicId, {
    customer: customerPublicId,
    page,
    limit: 20,
  });
  const deleteCustomer = useDeleteCustomer(storePublicId);
  const notFound = useRedirectWhenMissing(
    error,
    `/admin/stores/${storePublicId}/customers`,
    "Customer",
  );

  if (isLoading) {
    return (
      <div className="p-12 text-center text-sm font-medium text-muted-foreground animate-pulse">
        Loading customer details...
      </div>
    );
  }

  if (notFound) return null;

  if (isError || !customer) {
    return (
      <div className="p-12 text-center text-sm font-medium text-destructive">
        Failed to load customer.
      </div>
    );
  }

  const base = `/admin/stores/${storePublicId}`;
  const address = customer.deliveryAddress;
  const pages = orders?.meta.totalPages ?? 1;
  const cleanPhone = customer.phone?.replace(/[^0-9]/g, "") ?? "";
  const averageOrderValue =
    customer.totalOrders > 0
      ? Number(customer.totalSpent) / customer.totalOrders
      : 0;

  const copyDetails = () =>
    copyText(
      [
        `Name: ${customer.name}`,
        customer.phone ? `Phone: ${customer.phone}` : null,
        customer.email ? `Email: ${customer.email}` : null,
        address ? `Address: ${address}` : null,
      ]
        .filter(Boolean)
        .join("\n"),
      "Details",
    );

  const handleDelete = () => {
    if (
      !confirm(
        `Delete ${customer.name}? Their orders are kept, but the customer record and its notes are removed.`,
      )
    ) {
      return;
    }
    deleteCustomer.mutate(customerPublicId, {
      onSuccess: () => {
        toast.success("Customer deleted");
        router.push(`${base}/customers`);
      },
    });
  };

  const createOrderHref = `${base}/orders/new?customerPublicId=${customerPublicId}`;
  const editHref = `${base}/customers/${customerPublicId}/edit`;

  return (
    <div>
      <div className="flex gap-4 justify-between mb-6">
        <div>
          <div className="flex items-center gap-3">
            <Button
              onClick={() => router.back()}
              variant="ghost"
              size="icon"
              aria-label="Back"
            >
              <ArrowLeft />
            </Button>
            <h1 className="text-xl font-semibold tracking-tight truncate">
              {customer.name || "Anonymous Customer"}
            </h1>
          </div>
          <p className="text-sm text-muted-foreground mt-1 ml-10">
            {customer.lastOrderDate
              ? `Last order ${moment(customer.lastOrderDate).format("DD MMM YYYY")}`
              : "No orders yet"}
          </p>
        </div>

        <div className="flex items-center gap-2 pl-10 md:pl-0">
          <div className="hidden lg:flex items-center gap-2">
            <Can permission={Permission.ORDERS_CREATE}>
              <Button variant="outline" size="sm" asChild>
                <Link href={createOrderHref}>
                  <Plus className="size-4" />
                  Create order
                </Link>
              </Button>
            </Can>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" size="sm">
                  Contact <ChevronDown className="ml-2 size-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem asChild disabled={!cleanPhone}>
                  <a href={whatsAppLink(cleanPhone)} target="_blank" rel="noreferrer">
                    <MessageCircle className="size-4 mr-2" />
                    Message on WhatsApp
                  </a>
                </DropdownMenuItem>
                <DropdownMenuItem asChild disabled={!customer.phone}>
                  <a href={`tel:${customer.phone ?? ""}`}>
                    <Phone className="size-4 mr-2" />
                    Call
                  </a>
                </DropdownMenuItem>
                <DropdownMenuItem asChild disabled={!customer.email}>
                  <a href={`mailto:${customer.email ?? ""}`}>
                    <Mail className="size-4 mr-2" />
                    Email
                  </a>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={copyDetails}>
                  <Copy className="size-4 mr-2" />
                  Copy details
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>

            <Can permission={Permission.CUSTOMERS_UPDATE}>
              <Button variant="outline" size="sm" asChild>
                <Link href={editHref}>
                  <Pencil className="size-4" />
                  Edit
                </Link>
              </Button>
            </Can>

            <Can permission={Permission.CUSTOMERS_DELETE}>
              <Button
                variant="destructive"
                size="sm"
                onClick={handleDelete}
                disabled={deleteCustomer.isPending}
              >
                {deleteCustomer.isPending ? "Deleting..." : "Delete"}
              </Button>
            </Can>
          </div>

          {/* Phone actions */}
          <div className="lg:hidden">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="outline"
                  size="icon"
                  className="rounded-lg"
                  aria-label="More actions"
                >
                  <MoreHorizontal className="size-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <Can permission={Permission.ORDERS_CREATE}>
                  <DropdownMenuItem asChild>
                    <Link href={createOrderHref}>
                      <Plus className="size-4 mr-2" />
                      Create order
                    </Link>
                  </DropdownMenuItem>
                </Can>
                <Can permission={Permission.CUSTOMERS_UPDATE}>
                  <DropdownMenuItem asChild>
                    <Link href={editHref}>
                      <Pencil className="size-4 mr-2" />
                      Edit
                    </Link>
                  </DropdownMenuItem>
                </Can>
                <DropdownMenuItem asChild disabled={!cleanPhone}>
                  <a href={whatsAppLink(cleanPhone)} target="_blank" rel="noreferrer">
                    <MessageCircle className="size-4 mr-2" />
                    Message on WhatsApp
                  </a>
                </DropdownMenuItem>
                <DropdownMenuItem asChild disabled={!customer.phone}>
                  <a href={`tel:${customer.phone ?? ""}`}>
                    <Phone className="size-4 mr-2" />
                    Call
                  </a>
                </DropdownMenuItem>
                <DropdownMenuItem onClick={copyDetails}>
                  <Copy className="size-4 mr-2" />
                  Copy details
                </DropdownMenuItem>
                <Can permission={Permission.CUSTOMERS_DELETE}>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    onClick={handleDelete}
                    className="text-destructive focus:bg-destructive/10 focus:text-destructive"
                  >
                    <Trash2 className="size-4 mr-2" />
                    Delete
                  </DropdownMenuItem>
                </Can>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        <div className="space-y-6 lg:col-span-3">
          <Card>
            <CardContent>
              <dl className="grid grid-cols-2 gap-4 sm:gap-6">
                <div>
                  <dt className="text-sm text-muted-foreground mb-1">Orders</dt>
                  <dd className="text-lg font-semibold">{customer.totalOrders}</dd>
                </div>
                <div>
                  <dt className="text-sm text-muted-foreground mb-1">Total spent</dt>
                  <dd className="text-lg font-semibold">
                    {formatMoney(customer.totalSpent, currency)}
                  </dd>
                </div>
                <div>
                  <dt className="text-sm text-muted-foreground mb-1">
                    Average order
                  </dt>
                  <dd className="text-lg font-semibold">
                    {formatMoney(averageOrderValue, currency)}
                  </dd>
                </div>
                <div>
                  <dt className="text-sm text-muted-foreground mb-1">
                    Customer since
                  </dt>
                  <dd className="text-lg font-semibold">
                    {moment(customer.createdAt).format("DD MMM YYYY")}
                  </dd>
                </div>
              </dl>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Orders</CardTitle>
              {customer.phone && customer.totalOrders > 0 && (
                <CardAction>
                  <Button variant="link" size="sm" className="px-0" asChild>
                    <Link
                      href={`${base}/orders?search=${encodeURIComponent(customer.phone)}`}
                    >
                      View in orders
                    </Link>
                  </Button>
                </CardAction>
              )}
            </CardHeader>
            <CardContent className="p-0">
              {isOrdersLoading ? (
                <div className="px-6 pb-6">
                  <Skeleton className="h-24 rounded-xl" />
                </div>
              ) : orders?.data.length ? (
                <div className="divide-y divide-border">
                  {orders.data.filter((order) => !order.locked).map((order) => (
                    <Link
                      key={order.id}
                      href={`${base}/orders/${order.publicId}`}
                      className="p-4 sm:px-6 sm:py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-muted/30"
                    >
                      <div>
                        <div className="flex flex-wrap items-center gap-2 mb-1">
                          <span className="font-medium text-primary">
                            #{order.orderNumber.replace("ORD-", "")}
                          </span>
                          <Badge
                            variant={ORDER_STATUS_COLORS[order.status] ?? "secondary"}
                            className="text-[10px]"
                          >
                            {statusLabel(order.status)}
                          </Badge>
                        </div>
                        <p className="text-xs text-muted-foreground">
                          {moment(order.createdAt).format("DD MMM YYYY HH:mm")}
                        </p>
                      </div>
                      <div className="font-medium self-start sm:self-auto">
                        {formatMoney(order.total, currency)}
                      </div>
                    </Link>
                  ))}
                  {pages > 1 && (
                    <div className="px-4 sm:px-6 pb-3">
                      <Pager page={page} pages={pages} onChange={setPage} />
                    </div>
                  )}
                </div>
              ) : (
                <div className="px-6 pb-6 pt-2 space-y-3">
                  <p className="text-sm text-muted-foreground">
                    No orders yet.
                  </p>
                  <Can permission={Permission.ORDERS_CREATE}>
                    <Button variant="outline" size="sm" asChild>
                      <Link href={createOrderHref}>
                        <Plus className="size-4" />
                        Create their first order
                      </Link>
                    </Button>
                  </Can>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6 lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle>Contact</CardTitle>
              <Can permission={Permission.CUSTOMERS_UPDATE}>
                <CardAction>
                  <Button variant="outline" size="icon" className="rounded-lg" asChild>
                    <Link href={editHref} aria-label="Edit customer">
                      <Pencil />
                    </Link>
                  </Button>
                </CardAction>
              </Can>
            </CardHeader>
            <CardContent>
              <dl className="space-y-4">
                <div>
                  <dt className="text-sm font-medium mb-1">Phone</dt>
                  <dd className="flex items-center justify-between gap-2">
                    {customer.phone ? (
                      <>
                        <a
                          href={`tel:${customer.phone}`}
                          className="text-sm text-primary hover:underline"
                        >
                          {customer.phone}
                        </a>
                        <button
                          type="button"
                          onClick={() => copyText(customer.phone!, "Phone")}
                          aria-label="Copy phone"
                          className="text-muted-foreground hover:text-foreground transition-colors p-1"
                        >
                          <Copy className="size-4" />
                        </button>
                      </>
                    ) : (
                      <span className="text-sm text-muted-foreground">-</span>
                    )}
                  </dd>
                </div>

                <div>
                  <dt className="text-sm font-medium mb-1">Email</dt>
                  <dd className="flex items-center justify-between gap-2">
                    {customer.email ? (
                      <>
                        <a
                          href={`mailto:${customer.email}`}
                          className="text-sm text-primary hover:underline truncate"
                        >
                          {customer.email}
                        </a>
                        <button
                          type="button"
                          onClick={() => copyText(customer.email!, "Email")}
                          aria-label="Copy email"
                          className="text-muted-foreground hover:text-foreground transition-colors p-1"
                        >
                          <Copy className="size-4" />
                        </button>
                      </>
                    ) : (
                      <span className="text-sm text-muted-foreground">-</span>
                    )}
                  </dd>
                </div>

                <div>
                  <dt className="text-sm font-medium mb-1">Delivery address</dt>
                  <dd className="flex items-start justify-between gap-2">
                    {address ? (
                      <>
                        <span className="text-sm whitespace-pre-line">{address}</span>
                        <button
                          type="button"
                          onClick={() => copyText(address, "Address")}
                          aria-label="Copy address"
                          className="text-muted-foreground hover:text-foreground transition-colors p-1 shrink-0"
                        >
                          <Copy className="size-4" />
                        </button>
                      </>
                    ) : (
                      <span className="text-sm text-muted-foreground">
                        None on their orders yet
                      </span>
                    )}
                  </dd>
                  {address && (
                    <p className="text-xs text-muted-foreground mt-1">
                      From their most recent order
                    </p>
                  )}
                </div>

                <div>
                  <dt className="text-sm font-medium mb-2">Tags</dt>
                  <dd className="flex flex-wrap gap-1.5">
                    {customer.tags?.length ? (
                      customer.tags.map((tag) => (
                        <Badge key={tag.id} variant="secondary">
                          {tag.label}
                        </Badge>
                      ))
                    ) : (
                      <span className="text-sm text-muted-foreground">No tags</span>
                    )}
                  </dd>
                </div>
              </dl>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Notes</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm whitespace-pre-line text-muted-foreground">
                {customer.notes?.trim() || "No notes. Only your team sees these."}
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
