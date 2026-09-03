"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ChevronDown, Plus, CreditCard } from "lucide-react";
import { format } from "date-fns";
import { ORDER_STATUS, PAYMENT_STATUS, type Order, type OrderStatus, type PaymentStatus } from "@/types/order";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import {
  useUpdateOrderStatus,
  useUpdatePaymentStatus,
  useUpdateOrderNote,
  useBulkDeleteOrders,
} from "@/hooks/use-orders";
import { useStore } from "@/hooks/use-stores";
import { getCurrencySymbol } from "@/lib/utils";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

interface OrdersTableProps {
  storeId: string;
  orders?: Order[];
  isLoading: boolean;
}

function OrderStatusCell({
  order,
  storeId,
}: {
  order: Order;
  storeId: string;
}) {
  const updateStatus = useUpdateOrderStatus(storeId, order.id);

  return (
    <div onClick={(e) => e.stopPropagation()}>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Badge
            variant={
              order.status === ORDER_STATUS.CONFIRMED
                ? "warning"
                : order.status === ORDER_STATUS.COMPLETED
                  ? "success"
                  : "secondary"
            }
            className="uppercase text-[10px] font-bold cursor-pointer hover:opacity-80 transition-opacity gap-1 flex items-center"
          >
            {order.status}
            <ChevronDown className="h-3 w-3" />
          </Badge>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          {Object.values(ORDER_STATUS).map((status) => (
            <DropdownMenuItem
              key={status}
              onClick={() => updateStatus.mutate(status as OrderStatus)}
            >
              {status.replace(/_/g, " ").charAt(0).toUpperCase() +
                status.replace(/_/g, " ").slice(1).toLowerCase()}
            </DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}

function PaymentStatusCell({
  order,
  storeId,
}: {
  order: Order;
  storeId: string;
}) {
  const updatePaymentStatus = useUpdatePaymentStatus(storeId, order.id);

  return (
    <div onClick={(e) => e.stopPropagation()}>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Badge
            variant={order.paymentStatus === PAYMENT_STATUS.PAID ? "success" : "outline"}
            className={`uppercase text-[10px] font-bold cursor-pointer hover:opacity-80 transition-opacity gap-1 flex items-center ${
              order.paymentStatus === PAYMENT_STATUS.PAID
                ? "bg-green-50 text-green-700 border-green-200"
                : ""
            }`}
          >
            {order.paymentStatus}
            <ChevronDown className="h-3 w-3" />
          </Badge>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          {Object.values(PAYMENT_STATUS).map((status) => (
            <DropdownMenuItem
              key={status}
              onClick={() =>
                updatePaymentStatus.mutate(status as PaymentStatus)
              }
            >
              {status.replace(/_/g, " ").charAt(0).toUpperCase() +
                status.replace(/_/g, " ").slice(1).toLowerCase()}
            </DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}

function InternalNoteCell({
  order,
  storeId,
}: {
  order: Order;
  storeId: string;
}) {
  const updateNote = useUpdateOrderNote(storeId, order.id);
  const [note, setNote] = useState(order.note || "");
  const [isOpen, setIsOpen] = useState(false);

  const [prevOrderNote, setPrevOrderNote] = useState(order.note);

  if (order.note !== prevOrderNote) {
    setPrevOrderNote(order.note);
    setNote(order.note || "");
  }

  const handleSave = () => {
    updateNote.mutate(note, {
      onSuccess: () => setIsOpen(false),
    });
  };

  return (
    <div onClick={(e) => e.stopPropagation()}>
      <Popover open={isOpen} onOpenChange={setIsOpen}>
        <PopoverTrigger asChild>
          {order.note ? (
            <div className="cursor-pointer hover:bg-muted p-1 -ml-1 rounded transition-colors text-xs text-muted-foreground truncate max-w-37.5">
              {order.note}
            </div>
          ) : (
            <button className="flex items-center justify-center w-6 h-6 rounded bg-muted/50 text-muted-foreground hover:bg-muted hover:text-foreground transition-colors">
              <Plus className="h-4 w-4" />
            </button>
          )}
        </PopoverTrigger>
        <PopoverContent className="w-80 p-4" align="start">
          <div className="space-y-4">
            <h4 className="font-medium text-sm">Internal note</h4>
            <Textarea
              placeholder="Enter internal note..."
              value={note}
              onChange={(e) => setNote(e.target.value)}
              className="min-h-25 resize-none text-sm"
            />
            <Button
              className="w-full bg-slate-900 text-white hover:bg-slate-800"
              onClick={handleSave}
              disabled={updateNote.isPending}
            >
              {updateNote.isPending ? "Saving..." : "Save"}
            </Button>
          </div>
        </PopoverContent>
      </Popover>
    </div>
  );
}

export function OrdersTable({
  storeId,
  orders = [],
  isLoading,
}: OrdersTableProps) {
  const router = useRouter();
  const { store } = useStore(storeId);
  const currencySymbol = getCurrencySymbol(store?.meta?.currency);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const bulkDelete = useBulkDeleteOrders(storeId);

  const handleBulkDelete = () => {
    if (confirm("Are you sure you want to delete the selected orders?")) {
      bulkDelete.mutate(selectedIds, {
        onSuccess: () => setSelectedIds([]),
      });
    }
  };

  if (isLoading) {
    return (
      <div className="p-12 text-center text-sm font-medium text-muted-foreground animate-pulse">
        Loading orders...
      </div>
    );
  }

  if (orders.length === 0) {
    return (
      <div className="p-12 text-center text-sm font-medium text-muted-foreground">
        No orders found.
      </div>
    );
  }

  return (
    <div className="w-full">
      {/* Mobile View */}
      <div className="flex flex-col sm:hidden w-full">
        <div className="flex items-center justify-between px-4 py-1 h-12 border-b border-border bg-subtle/50">
          <div className="flex items-center gap-3">
            <Checkbox
              checked={
                selectedIds.length === orders.length && orders.length
                  ? true
                  : selectedIds.length
                    ? "indeterminate"
                    : false
              }
              onCheckedChange={(checked) => {
                if (checked) {
                  setSelectedIds(orders.map((o) => o.id));
                } else {
                  setSelectedIds([]);
                }
              }}
            />
            <span className="text-sm font-medium">
              {selectedIds.length
                ? `${selectedIds.length} selected`
                : "Select all"}
            </span>
          </div>
          {selectedIds.length && (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" size="sm">
                  Actions <ChevronDown className="ml-2 h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem
                  className="text-destructive focus:text-destructive"
                  onClick={handleBulkDelete}
                  disabled={bulkDelete.isPending}
                >
                  Delete
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          )}
        </div>
        {orders.map((order) => (
          <div
            key={order.id}
            onClick={() =>
              router.push(`/admin/stores/${storeId}/orders/${order.id}`)
            }
            className="flex items-start gap-4 p-4 border-b border-border last:border-0 hover:bg-subtle/30 cursor-pointer"
          >
            <div className="pt-1" onClick={(e) => e.stopPropagation()}>
              <Checkbox
                checked={selectedIds.includes(order.id)}
                onCheckedChange={(checked) => {
                  if (checked) {
                    setSelectedIds((prev) => [...prev, order.id]);
                  } else {
                    setSelectedIds((prev) =>
                      prev.filter((id) => id !== order.id),
                    );
                  }
                }}
              />
            </div>
            <div className="flex flex-col gap-1 w-full">
              <div className="flex items-center gap-2">
                <span className="font-semibold text-sm">
                  #{order.orderNumber.replace("ORD-", "")}
                </span>
                <span className="font-medium text-sm text-foreground">
                  {order.customerName}
                </span>
              </div>
              <div className="text-sm text-muted-foreground">
                {currencySymbol}{Number(order.total).toFixed(2)}{" "}
                {order.createdAt
                  ? format(new Date(order.createdAt), "dd MMM yyyy HH:mm")
                  : ""}
              </div>
              <div className="flex items-center gap-2 mt-1 flex-wrap">
                <Badge
                  variant={
                    order.status === ORDER_STATUS.CONFIRMED
                      ? "warning"
                      : order.status === ORDER_STATUS.COMPLETED
                        ? "success"
                        : "secondary"
                  }
                  className="uppercase text-[10px] font-bold"
                >
                  {order.status}
                </Badge>
                <Badge
                  variant={
                    order.paymentStatus === PAYMENT_STATUS.PAID ? "success" : "outline"
                  }
                  className={`uppercase text-[10px] font-bold gap-1 ${
                    order.paymentStatus === PAYMENT_STATUS.PAID
                      ? "bg-green-50 text-green-700 border-green-200"
                      : ""
                  }`}
                >
                  {order.paymentStatus === PAYMENT_STATUS.PAID && (
                    <CreditCard className="h-3 w-3" />
                  )}
                  {order.paymentStatus}
                </Badge>
                {order.deliveryOptionName && (
                  <Badge
                    variant="outline"
                    className="uppercase text-[10px] font-bold"
                  >
                    {order.deliveryOptionName}
                  </Badge>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Desktop View */}
      <div className="hidden sm:block overflow-x-auto">
        <Table>
          <TableHeader className="bg-subtle/50">
            <TableRow className="border-border">
              <TableHead className="w-12 pl-4">
                <Checkbox
                  checked={
                    selectedIds.length === orders.length && orders.length
                      ? true
                      : selectedIds.length
                        ? "indeterminate"
                        : false
                  }
                  onCheckedChange={(checked) => {
                    if (checked) {
                      setSelectedIds(orders.map((o) => o.id));
                    } else {
                      setSelectedIds([]);
                    }
                  }}
                  aria-label="Select all"
                />
              </TableHead>
              <TableHead>
                {selectedIds.length ? (
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="outline" size="sm" className="-ml-3">
                        {selectedIds.length} selected{" "}
                        <ChevronDown className="ml-2 h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="start">
                      <DropdownMenuItem
                        className="text-destructive focus:text-destructive"
                        onClick={handleBulkDelete}
                        disabled={bulkDelete.isPending}
                      >
                        Delete
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                ) : (
                  "Order"
                )}
              </TableHead>
              <TableHead>Customer</TableHead>
              <TableHead>Total</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Payment</TableHead>
              <TableHead>Items</TableHead>
              <TableHead>Internal note</TableHead>
              <TableHead className="pr-4">Delivery</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {orders.map((order) => (
              <TableRow
                key={order.id}
                className="cursor-pointer border-border hover:bg-subtle/30 transition-colors group"
                onClick={() =>
                  router.push(`/admin/stores/${storeId}/orders/${order.id}`)
                }
              >
                <TableCell
                  className="pl-4"
                  onClick={(e) => e.stopPropagation()}
                >
                  <Checkbox
                    checked={selectedIds.includes(order.id)}
                    onCheckedChange={(checked) => {
                      if (checked) {
                        setSelectedIds((prev) => [...prev, order.id]);
                      } else {
                        setSelectedIds((prev) =>
                          prev.filter((id) => id !== order.id),
                        );
                      }
                    }}
                  />
                </TableCell>
                <TableCell className="font-medium text-blue-600 hover:underline">
                  #{order.orderNumber.replace("ORD-", "")}
                </TableCell>
                <TableCell>{order.customerName}</TableCell>
                <TableCell>{currencySymbol}{Number(order.total).toFixed(2)}</TableCell>
                <TableCell onClick={(e) => e.stopPropagation()}>
                  <OrderStatusCell order={order} storeId={storeId} />
                </TableCell>
                <TableCell onClick={(e) => e.stopPropagation()}>
                  <PaymentStatusCell order={order} storeId={storeId} />
                </TableCell>
                <TableCell>{order.items?.length || 0}</TableCell>
                <TableCell
                  className="max-w-37.5"
                  onClick={(e) => e.stopPropagation()}
                >
                  <InternalNoteCell order={order} storeId={storeId} />
                </TableCell>
                <TableCell className="pr-4">
                  {order.deliveryOptionName || ""}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
