"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ChevronDown, Lock, Plus } from "lucide-react";
import moment from "moment";
import {
  ORDER_STATUS,
  type ListedOrder,
  type Order,
  type OrderStatus,
  ORDER_STATUS_COLORS,
  ORDER_STATUS_LABELS,
} from "@ordexe/shared/types/order";
import { Checkbox } from "@ordexe/ui/components/checkbox";
import { Badge } from "@ordexe/ui/components/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@ordexe/ui/components/dropdown-menu";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@ordexe/ui/components/popover";
import { Textarea } from "@ordexe/ui/components/textarea";
import { Button } from "@ordexe/ui/components/button";
import {
  useUpdateOrderStatus,
  useUpdateOrderNote,
  useBulkDeleteOrders,
} from "@/hooks/use-orders";
import { useStore } from "@/hooks/use-stores";
import { useUpgradePrompt } from "@/hooks/use-plan-limit-handler";
import { useCan } from "@/hooks/use-permissions";
import { Permission } from "@/lib/permissions";
import { LOCKED_ORDER_MESSAGE } from "./LockedOrderCard";
import { formatMoney } from "@ordexe/shared/lib/format";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@ordexe/ui/components/table";

interface OrdersTableProps {
  storePublicId: string;
  orders?: ListedOrder[];
  isLoading: boolean;
}

function OrderStatusCell({
  order,
  storePublicId,
}: {
  order: Order;
  storePublicId: string;
}) {
  const updateStatus = useUpdateOrderStatus(storePublicId, order.publicId);
  const canUpdate = useCan(Permission.ORDERS_UPDATE);

  // Whoever may not change an order sees its status, with no menu to change it.
  if (!canUpdate) {
    return (
      <Badge variant={ORDER_STATUS_COLORS[order.status]} className="uppercase text-[10px] font-bold">
        {order.status}
      </Badge>
    );
  }

  return (
    <div onClick={(e) => e.stopPropagation()}>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Badge
            variant={ORDER_STATUS_COLORS[order.status]}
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
              {ORDER_STATUS_LABELS[status]}
            </DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}

function InternalNoteCell({
  order,
  storePublicId,
}: {
  order: Order;
  storePublicId: string;
}) {
  const updateNote = useUpdateOrderNote(storePublicId, order.publicId);
  const canUpdate = useCan(Permission.ORDERS_UPDATE);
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

  // Whoever may not change an order reads its note, with no way to write one.
  if (!canUpdate) {
    return order.note ? (
      <div className="text-xs text-muted-foreground truncate max-w-37.5">{order.note}</div>
    ) : null;
  }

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

/**
 * What a locked order's row says where its customer would be. Quiet on
 * purpose: the banner above the list is the one Upgrade button. A click
 * anywhere on the row opens the plans; this is the part a keyboard can reach
 * (its click bubbles up to the row).
 */
function LockedHint({ orderNumber }: { orderNumber: string }) {
  return (
    <Button
      type="button"
      variant="ghost"
      className="h-auto p-0 font-normal text-muted-foreground hover:bg-transparent"
      aria-label={`Order #${orderNumber.replace("ORD-", "")} is locked. Upgrade to see it.`}
    >
      Locked
    </Button>
  );
}

export function OrdersTable({
  storePublicId,
  orders = [],
  isLoading,
}: OrdersTableProps) {
  const router = useRouter();
  const { store } = useStore(storePublicId);
  const currency = store?.meta?.currency;
  const [selectedPublicIds, setSelectedPublicIds] = useState<string[]>([]);
  const bulkDelete = useBulkDeleteOrders(storePublicId);
  const canDelete = useCan(Permission.ORDERS_DELETE);
  // The first column holds the picker, and the lock of a locked order: with neither, it is not there,
  // and the next one takes its gutter.
  const hasFirstColumn = canDelete || orders.some((order) => order.locked);
  const lead = hasFirstColumn ? "" : "pl-4";
  const showUpgrade = useUpgradePrompt(storePublicId);
  const showLocked = () =>
    showUpgrade({ feature: "max-orders", title: "This order is locked", message: LOCKED_ORDER_MESSAGE });
  // Locked orders can't be picked: they can't be deleted either.
  const openOrders = orders.filter((order) => !order.locked);

  const handleBulkDelete = () => {
    if (confirm("Are you sure you want to delete the selected orders?")) {
      bulkDelete.mutate(selectedPublicIds, {
        onSuccess: () => setSelectedPublicIds([]),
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
        {canDelete && (
          <div className="flex items-center justify-between px-4 py-1 h-12 border-b border-border bg-subtle/50">
            <div className="flex items-center gap-3">
              <Checkbox
                checked={
                  selectedPublicIds.length === openOrders.length && openOrders.length
                    ? true
                    : selectedPublicIds.length
                      ? "indeterminate"
                      : false
                }
                onCheckedChange={(checked) => {
                  if (checked) {
                    setSelectedPublicIds(openOrders.map((o) => o.publicId));
                  } else {
                    setSelectedPublicIds([]);
                  }
                }}
              />
              <span className="text-sm font-medium">
                {selectedPublicIds.length
                  ? `${selectedPublicIds.length} selected`
                  : "Select all"}
              </span>
            </div>
            {selectedPublicIds.length && (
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
        )}
        {orders.map((order) => order.locked ? (
          <div
            key={order.id}
            onClick={showLocked}
            className="flex items-start gap-4 p-4 border-b border-border last:border-0 bg-subtle/30 cursor-pointer"
          >
            <Lock className="mt-1 size-4 text-muted-foreground" />
            <div className="flex flex-col gap-1 w-full">
              <span className="font-semibold text-sm">
                #{order.orderNumber.replace("ORD-", "")}
              </span>
              <div className="text-sm text-muted-foreground">
                {formatMoney(order.total, currency)}{" "}
                {moment(order.createdAt).format("DD MMM YYYY HH:mm")}
              </div>
              <div className="flex items-center gap-2 mt-1 flex-wrap">
                <Badge
                  variant={ORDER_STATUS_COLORS[order.status]}
                  className="uppercase text-[10px] font-bold"
                >
                  {order.status}
                </Badge>
                <LockedHint orderNumber={order.orderNumber} />
              </div>
            </div>
          </div>
        ) : (
          <div
            key={order.id}
            onClick={() =>
              router.push(`/admin/stores/${storePublicId}/orders/${order.publicId}`)
            }
            className="flex items-start gap-4 p-4 border-b border-border last:border-0 hover:bg-subtle/30 cursor-pointer"
          >
            {canDelete && (
              <div className="pt-1" onClick={(e) => e.stopPropagation()}>
                <Checkbox
                  checked={selectedPublicIds.includes(order.publicId)}
                  onCheckedChange={(checked) => {
                    if (checked) {
                      setSelectedPublicIds((prev) => [...prev, order.publicId]);
                    } else {
                      setSelectedPublicIds((prev) =>
                        prev.filter((id) => id !== order.publicId),
                      );
                    }
                  }}
                />
              </div>
            )}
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
                {formatMoney(order.total, currency)}{" "}
                {order.createdAt
                  ? moment(order.createdAt).format("DD MMM YYYY HH:mm")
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
              {hasFirstColumn && (
                <TableHead className="w-12 pl-4">
                  {canDelete && (
                    <Checkbox
                      checked={
                        selectedPublicIds.length === openOrders.length && openOrders.length
                          ? true
                          : selectedPublicIds.length
                            ? "indeterminate"
                            : false
                      }
                      onCheckedChange={(checked) => {
                        if (checked) {
                          setSelectedPublicIds(openOrders.map((o) => o.publicId));
                        } else {
                          setSelectedPublicIds([]);
                        }
                      }}
                      aria-label="Select all"
                    />
                  )}
                </TableHead>
              )}
              <TableHead className={lead}>
                {selectedPublicIds.length ? (
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="outline" size="sm" className="-ml-3">
                        {selectedPublicIds.length} selected{" "}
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
              <TableHead>Items</TableHead>
              <TableHead>Internal note</TableHead>
              <TableHead className="pr-4">Delivery</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {orders.map((order) => order.locked ? (
              <TableRow
                key={order.id}
                onClick={showLocked}
                className="cursor-pointer border-border bg-subtle/30 hover:bg-subtle/50 transition-colors"
              >
                <TableCell className="pl-4">
                  <Lock className="size-4 text-muted-foreground" />
                </TableCell>
                <TableCell className="font-medium">
                  #{order.orderNumber.replace("ORD-", "")}
                  <div className="text-xs font-normal text-muted-foreground">
                    {moment(order.createdAt).format("DD MMM YYYY HH:mm")}
                  </div>
                </TableCell>
                <TableCell>
                  <LockedHint orderNumber={order.orderNumber} />
                </TableCell>
                <TableCell>{formatMoney(order.total, currency)}</TableCell>
                <TableCell>
                  <Badge
                    variant={ORDER_STATUS_COLORS[order.status]}
                    className="uppercase text-[10px] font-bold"
                  >
                    {order.status}
                  </Badge>
                </TableCell>
                <TableCell colSpan={3} />
              </TableRow>
            ) : (
              <TableRow
                key={order.id}
                className="cursor-pointer border-border hover:bg-subtle/30 transition-colors group"
                onClick={() =>
                  router.push(`/admin/stores/${storePublicId}/orders/${order.publicId}`)
                }
              >
                {hasFirstColumn && (
                  <TableCell
                    className="pl-4"
                    onClick={(e) => e.stopPropagation()}
                  >
                    {canDelete && (
                      <Checkbox
                        checked={selectedPublicIds.includes(order.publicId)}
                        onCheckedChange={(checked) => {
                          if (checked) {
                            setSelectedPublicIds((prev) => [...prev, order.publicId]);
                          } else {
                            setSelectedPublicIds((prev) =>
                              prev.filter((id) => id !== order.publicId),
                            );
                          }
                        }}
                      />
                    )}
                  </TableCell>
                )}
                <TableCell className={`font-medium text-blue-600 hover:underline ${lead}`}>
                  #{order.orderNumber.replace("ORD-", "")}
                </TableCell>
                <TableCell>{order.customerName}</TableCell>
                <TableCell>
                  {formatMoney(order.total, currency)}
                </TableCell>
                <TableCell onClick={(e) => e.stopPropagation()}>
                  <OrderStatusCell order={order} storePublicId={storePublicId} />
                </TableCell>
                <TableCell>{order.items?.length || 0}</TableCell>
                <TableCell
                  className="max-w-37.5"
                  onClick={(e) => e.stopPropagation()}
                >
                  <InternalNoteCell order={order} storePublicId={storePublicId} />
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
