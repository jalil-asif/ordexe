"use client";

import React from "react";
import {
  Tag,
  MoreHorizontal,
  Edit,
  Trash2,
  Truck,
} from "lucide-react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@ordexe/ui/components/table";
import { Badge } from "@ordexe/ui/components/badge";
import { Button } from "@ordexe/ui/components/button";
import { Skeleton } from "@ordexe/ui/components/skeleton";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@ordexe/ui/components/dropdown-menu";
import {
  DISCOUNT_TYPE,
  DISCOUNT_VALUE_TYPE,
  DISCOUNT_MIN_REQUIREMENT,
  type Discount,
} from "@/types/discount";
import { useStore } from "@/hooks/use-stores";
import { getCurrencySymbol } from "@ordexe/shared/lib/format";
import moment from "moment";

interface DiscountsTableProps {
  storePublicId: string;
  discounts: Discount[];
  isLoading: boolean;
  onEdit: (discount: Discount) => void;
  /** Omit to hide the delete action (e.g. roles that cannot delete). */
  onDelete?: (discount: Discount) => void;
}

export function DiscountsTable({
  storePublicId,
  discounts,
  isLoading,
  onEdit,
  onDelete,
}: DiscountsTableProps) {
  const { store } = useStore(storePublicId);
  const currencySymbol = getCurrencySymbol(store?.meta?.currency);
  // Helper to format discount value string
  const formatDiscountDetails = (discount: Discount) => {
    if (discount.type === DISCOUNT_TYPE.FREE_DELIVERY) {
      return (
        <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
          <Truck className="size-3.5 text-primary/70 shrink-0" />
          <span>Free delivery</span>
          {discount.code && (
            <span className="font-mono font-medium text-foreground bg-muted/70 px-1.5 py-0.2 rounded border border-border/60">
              {discount.code}
            </span>
          )}
        </span>
      );
    }

    const valueStr =
      discount.valueType === DISCOUNT_VALUE_TYPE.PERCENTAGE
        ? `${discount.value}% off`
        : `${currencySymbol}${Number(discount.value ?? 0).toFixed(2)} off`;

    const typeLabel =
      discount.type === DISCOUNT_TYPE.DISCOUNT_CODE ? "Discount code" : "Order value discount";

    const requirementStr =
      discount.minimumRequirement === DISCOUNT_MIN_REQUIREMENT.MIN_PURCHASE_AMOUNT &&
      discount.minimumPurchaseAmount
        ? ` on orders over ${currencySymbol}${Number(discount.minimumPurchaseAmount).toFixed(2)}`
        : discount.minimumRequirement === DISCOUNT_MIN_REQUIREMENT.MIN_TOTAL_ITEMS &&
          discount.minimumTotalItems
        ? ` on ${discount.minimumTotalItems}+ items`
        : "";

    return (
      <span className="flex items-center gap-2 flex-wrap text-xs text-muted-foreground">
        <span className="font-medium text-foreground">{valueStr}</span>
        {requirementStr && <span>{requirementStr}</span>}
        <span className="text-muted-foreground/60">•</span>
        <span>{typeLabel}</span>
        {discount.code && (
          <span className="font-mono font-medium text-foreground bg-muted/70 px-1.5 py-0.2 rounded border border-border/60">
            {discount.code}
          </span>
        )}
      </span>
    );
  };

  // Helper to determine status and render badge
  const renderStatusBadge = (discount: Discount) => {
    const now = moment();
    const startDate = moment(discount.startDate);
    const endDate = discount.endDate ? moment(discount.endDate) : null;

    if (!discount.isActive) {
      return (
        <Badge
          variant="outline"
          className="bg-muted text-muted-foreground border-border font-semibold text-[11px] px-2.5 py-0.5 rounded-full"
        >
          INACTIVE
        </Badge>
      );
    }

    if (startDate.isAfter(now)) {
      return (
        <Badge
          variant="outline"
          className="bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20 font-semibold text-[11px] px-2.5 py-0.5 rounded-full"
        >
          SCHEDULED
        </Badge>
      );
    }

    if (discount.hasEndDate && endDate && endDate.isBefore(now)) {
      return (
        <Badge
          variant="outline"
          className="bg-destructive/10 text-destructive border-destructive/20 font-semibold text-[11px] px-2.5 py-0.5 rounded-full"
        >
          EXPIRED
        </Badge>
      );
    }

    return (
      <Badge
        variant="outline"
        className="bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-emerald-500/20 font-semibold text-[11px] px-2.5 py-0.5 rounded-full"
      >
        ACTIVE
      </Badge>
    );
  };

  if (isLoading) {
    return (
      <div className="p-6 space-y-4">
        {[1, 2, 3, 4].map((i) => (
          <div
            key={i}
            className="flex items-center justify-between gap-4 py-3.5 border-b border-border/60 last:border-0"
          >
            <div className="flex items-center gap-3">
              <Skeleton className="size-4 rounded-sm" />
              <div className="space-y-1.5">
                <Skeleton className="h-4 w-40 rounded-md" />
                <Skeleton className="h-3 w-56 rounded-md" />
              </div>
            </div>
            <Skeleton className="h-6 w-16 rounded-full" />
          </div>
        ))}
      </div>
    );
  }

  if (discounts.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center p-12 text-center">
        <div className="size-12 rounded-2xl bg-muted/60 flex items-center justify-center text-muted-foreground mb-3">
          <Tag className="size-6" />
        </div>
        <h3 className="font-heading font-semibold text-base text-foreground">
          No discounts found
        </h3>
        <p className="text-xs sm:text-sm text-muted-foreground max-w-sm mt-1">
          No discount offers match your current search query or active filter. Try adjusting your search term or create a new discount.
        </p>
      </div>
    );
  }

  return (
    <div>
      {/* ── Desktop View (<Table>) ── */}
      <div className="hidden md:block overflow-x-auto">
        <Table>
          <TableHeader className="bg-muted/30">
            <TableRow className="border-border hover:bg-transparent">
              <TableHead className="font-heading font-semibold text-xs text-muted-foreground pl-6">
                Discounts
              </TableHead>
              <TableHead className="font-heading font-semibold text-xs text-muted-foreground text-right pr-6">
                Status & Actions
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {discounts.map((discount) => {
              return (
                <TableRow
                  key={discount.id}
                  className="border-border/60 transition-colors hover:bg-muted/40 group"
                >
                  {/* Title & Details */}
                  <TableCell className="pl-6 py-4">
                    <div
                      onClick={() => onEdit(discount)}
                      className="group/link cursor-pointer space-y-1"
                    >
                      <h4 className="font-heading font-semibold text-sm text-foreground group-hover/link:text-primary transition-colors hover:underline">
                        {discount.title}
                      </h4>
                      <div>{formatDiscountDetails(discount)}</div>
                    </div>
                  </TableCell>

                  {/* Status Badge & Actions */}
                  <TableCell className="py-4 text-right pr-6">
                    <div className="flex items-center justify-end gap-3">
                      {renderStatusBadge(discount)}

                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="size-8 text-muted-foreground hover:text-foreground cursor-pointer shrink-0"
                          >
                            <MoreHorizontal className="size-4" />
                            <span className="sr-only">Open menu</span>
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem
                            onClick={() => onEdit(discount)}
                            className="cursor-pointer gap-2"
                          >
                            <Edit className="size-4 text-muted-foreground" />
                            <span>Edit discount</span>
                          </DropdownMenuItem>
                          {onDelete && (
                            <DropdownMenuItem
                              onClick={() => onDelete(discount)}
                              className="cursor-pointer gap-2 text-destructive focus:text-destructive"
                            >
                              <Trash2 className="size-4" />
                              <span>Delete discount</span>
                            </DropdownMenuItem>
                          )}
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </div>

      {/* ── Mobile-First Card List View (< md) ── */}
      <div className="block md:hidden divide-y divide-border/60">
        {discounts.map((discount) => {
          return (
            <div
              key={discount.id}
              className="p-4 transition-colors space-y-3 bg-card hover:bg-muted/20"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-3.5 min-w-0 flex-1">
                  <div
                    onClick={() => onEdit(discount)}
                    className="min-w-0 flex-1 group/link cursor-pointer space-y-1"
                  >
                    <h4 className="font-heading font-semibold text-sm text-foreground truncate group-hover/link:text-primary transition-colors hover:underline">
                      {discount.title}
                    </h4>
                    <div>{formatDiscountDetails(discount)}</div>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  {renderStatusBadge(discount)}
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="size-8 text-muted-foreground hover:text-foreground cursor-pointer"
                      >
                        <MoreHorizontal className="size-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem
                        onClick={() => onEdit(discount)}
                        className="cursor-pointer gap-2"
                      >
                        <Edit className="size-4" />
                        <span>Edit</span>
                      </DropdownMenuItem>
                      {onDelete && (
                        <DropdownMenuItem
                          onClick={() => onDelete(discount)}
                          className="cursor-pointer gap-2 text-destructive focus:text-destructive"
                        >
                          <Trash2 className="size-4" />
                          <span>Delete</span>
                        </DropdownMenuItem>
                      )}
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
