"use client";

/* eslint-disable @next/next/no-img-element */
"use client";

import Link from "next/link";
import { ShoppingBagIcon } from "lucide-react";
import { DISCOUNT_TYPE } from "@/types/discount";
import type { AppliedDiscount } from "./DiscountCodeCard";
import { useStorefrontPath } from "@/components/features/storefront/shared/StorefrontBaseProvider";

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
  total: number;
  appliedDiscount: AppliedDiscount | null;
  showItems: boolean;
  currency: string;
  brandColor: string;
}

export function OrderSummaryCard({
  items,
  subtotal,
  deliveryFee,
  total,
  appliedDiscount,
  showItems,
  currency,
  brandColor,
}: OrderSummaryCardProps) {
  const sp = useStorefrontPath();
  const itemsCount = items.reduce((acc, i) => acc + i.quantity, 0);

  return (
    <div className="p-6 rounded-2xl border border-border bg-card shadow-2xs space-y-4">
      <div className="flex items-center justify-between border-b border-border pb-3">
        <h5 className="font-semibold text-base text-foreground flex items-center gap-2">
          <ShoppingBagIcon className="size-4" style={{ color: brandColor }} />
          <span>Summary ({itemsCount} items)</span>
        </h5>
        <Link
          href={sp(`/cart`)}
          className="text-xs font-semibold underline"
          style={{ color: brandColor }}
        >
          Edit bag
        </Link>
      </div>

      {showItems && items.length && (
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
                    Qty: {item.quantity} × {item.price.toLocaleString()}{" "}
                    {currency}
                  </p>
                </div>
              </div>
              <div
                className="font-semibold text-xs sm:text-sm shrink-0 pt-0.5"
                style={{ color: brandColor }}
              >
                {(item.price * item.quantity).toLocaleString()} {currency}
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="space-y-2 text-sm pt-1">
        <div className="flex justify-between text-muted-foreground">
          <span>Subtotal:</span>
          <span className="font-medium text-foreground">
            {subtotal.toLocaleString()} {currency}
          </span>
        </div>
        <div className="flex justify-between text-muted-foreground">
          <span>Delivery Fee:</span>
          <span className="font-medium text-foreground">
            {appliedDiscount?.code === DISCOUNT_TYPE.FREE_DELIVERY ? (
              <span className="line-through opacity-50 mr-2">
                {deliveryFee === 0
                  ? ""
                  : `${deliveryFee.toLocaleString()} ${currency}`}
              </span>
            ) : null}
            {appliedDiscount?.code === DISCOUNT_TYPE.FREE_DELIVERY ||
            deliveryFee === 0
              ? "Free"
              : `${deliveryFee.toLocaleString()} ${currency}`}
          </span>
        </div>
        {appliedDiscount && (
          <div className="flex justify-between text-emerald-600 font-medium">
            <span>Discount ({appliedDiscount.code}):</span>
            <span>
              -{appliedDiscount.discountAmount.toLocaleString()} {currency}
            </span>
          </div>
        )}
        <div className="flex justify-between font-semibold text-base sm:text-lg pt-3 border-t border-border text-foreground">
          <span>Total Payable:</span>
          <span style={{ color: brandColor }}>
            {total.toLocaleString()} {currency}
          </span>
        </div>
      </div>
    </div>
  );
}
