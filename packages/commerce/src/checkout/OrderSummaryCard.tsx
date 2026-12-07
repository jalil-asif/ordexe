"use client";

/* eslint-disable @next/next/no-img-element */

import Link from "next/link";
import { ShoppingBagIcon } from "lucide-react";
import { formatMoney } from "@ordexe/shared/lib/format";
import { isSameLine } from "@ordexe/shared/lib/bag";
import type { BagLine } from "@ordexe/shared/types/storefront";
import type { AppliedDiscount } from "./DiscountCodeCard";

interface SummaryItem {
  productId: string;
  variantId?: string;
  name: string;
  variantName?: string;
  price: number;
  quantity: number;
  image?: string;
}

interface OrderSummaryCardProps {
  items: SummaryItem[];
  subtotal: number;
  deliveryFee: number;
  /** Whether a delivery option is chosen; no option means no fee line. */
  hasDelivery: boolean;
  total: number;
  appliedDiscount: AppliedDiscount | null;
  showItems: boolean;
  currency: string;
  brandColor: string;
  /** The "Edit bag" link; hidden without it. */
  cartHref?: string;
  /** Lines the store can't sell any more, flagged where they are listed. */
  unavailable?: BagLine[];
}

export function OrderSummaryCard({
  items,
  subtotal,
  deliveryFee,
  hasDelivery,
  total,
  appliedDiscount,
  showItems,
  currency,
  brandColor,
  cartHref,
  unavailable,
}: OrderSummaryCardProps) {
  const itemsCount = items.reduce((acc, i) => acc + i.quantity, 0);

  return (
    <div className="p-6 rounded-2xl border border-border bg-card shadow-2xs space-y-4">
      <div className="flex items-center justify-between border-b border-border pb-3">
        <h5 className="font-semibold text-base text-foreground flex items-center gap-2">
          <ShoppingBagIcon className="size-4" style={{ color: brandColor }} />
          <span>Summary ({itemsCount} items)</span>
        </h5>
        {cartHref && (
          <Link
            href={cartHref}
            className="text-xs font-semibold underline"
            style={{ color: brandColor }}
          >
            Edit bag
          </Link>
        )}
      </div>

      {showItems && items.length > 0 && (
        <div className="divide-y divide-border border-b border-border pb-3 max-h-64 overflow-y-auto space-y-3 pt-1">
          {items.map((item) => (
            <div
              key={`${item.productId}-${item.variantId || "base"}`}
              className="pt-3 pb-3 last:pb-0 first:pt-0 flex items-start justify-between gap-3 text-sm"
            >
              <div className="flex items-start gap-3 min-w-0 flex-1">
                <div className="size-11 rounded-lg bg-subtle border border-border/60 flex items-center justify-center shrink-0 overflow-hidden text-lg">
                  {item.image ? (
                    <img
                      src={item.image}
                      alt={item.name}
                      className="size-full object-cover"
                    />
                  ) : (
                    <span>🛍️</span>
                  )}
                </div>
                <div className="min-w-0 flex-1 space-y-0.5">
                  <p className="font-medium text-foreground truncate text-xs sm:text-sm leading-snug">
                    {item.name}
                  </p>
                  {item.variantName && (
                    <p className="text-[11px] text-muted-foreground truncate">
                      {item.variantName}
                    </p>
                  )}
                  <p className="text-xs text-muted-foreground font-mono">
                    Qty: {item.quantity} × {formatMoney(item.price, currency)}
                  </p>
                  {unavailable?.some((line) => isSameLine(line, item)) && (
                    <p className="text-[11px] font-medium text-destructive">
                      Not available in the store
                    </p>
                  )}
                </div>
              </div>
              <div
                className="font-semibold text-xs sm:text-sm shrink-0 pt-0.5"
                style={{ color: brandColor }}
              >
                {formatMoney(item.price * item.quantity, currency)}
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="space-y-2 text-sm pt-1">
        <div className="flex justify-between text-muted-foreground">
          <span>Subtotal:</span>
          <span className="font-medium text-foreground">
            {formatMoney(subtotal, currency)}
          </span>
        </div>
        {hasDelivery && (
          <div className="flex justify-between text-muted-foreground">
            <span>Delivery Fee:</span>
            <span className="font-medium text-foreground">
              {deliveryFee === 0 ? "Free" : formatMoney(deliveryFee, currency)}
            </span>
          </div>
        )}
        {appliedDiscount && appliedDiscount.discountAmount > 0 && (
          <div className="flex justify-between text-emerald-600 font-medium">
            <span>
              Discount ({appliedDiscount.code ?? appliedDiscount.title ?? "automatic"}):
            </span>
            <span>
              -{formatMoney(appliedDiscount.discountAmount, currency)}
            </span>
          </div>
        )}
        <div className="flex justify-between font-semibold text-base sm:text-lg pt-3 border-t border-border text-foreground">
          <span>Total Payable:</span>
          <span style={{ color: brandColor }}>
            {formatMoney(total, currency)}
          </span>
        </div>
      </div>
    </div>
  );
}
