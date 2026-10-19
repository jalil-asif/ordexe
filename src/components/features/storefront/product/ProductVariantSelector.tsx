"use client";

import type { StorefrontProductVariant } from "@/types/storefront";
import { formatMoney } from "@/lib/utils";

interface ProductVariantSelectorProps {
  variants: StorefrontProductVariant[];
  activeVariantId: string | undefined;
  onSelect: (variantId: string) => void;
  fallbackPrice: number;
  originalPrice: number;
  brandColor: string;
  currency: string;
}

export function ProductVariantSelector({
  variants,
  activeVariantId,
  onSelect,
  fallbackPrice,
  originalPrice,
  brandColor,
  currency,
}: ProductVariantSelectorProps) {
  if (variants.length === 0) return null;

  return (
    <div className="space-y-3 pt-2">
      <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
        Select Option
      </h3>
      <div className="space-y-2">
        {variants.map((variant) => {
          const isSelected = activeVariantId === variant.id;
          const isSoldOut = Boolean(variant.isSoldOut);
          const vPrice =
            typeof variant.price === "number"
              ? variant.price
              : Number(variant.price) || fallbackPrice;
          // The variant's own compare-at price, else the product's.
          const vOriginal = Number(variant.originalPrice) || originalPrice;

          return (
            <div
              key={variant.id}
              onClick={() => !isSoldOut && onSelect(variant.id)}
              aria-disabled={isSoldOut}
              className={`flex items-center justify-between p-3.5 rounded-xl border transition-all gap-3 select-none ${isSoldOut ? "cursor-not-allowed opacity-60" : "cursor-pointer"}`}
              style={{
                borderColor: isSelected ? brandColor : "var(--border)",
                backgroundColor: isSelected
                  ? `${brandColor}12`
                  : "var(--card)",
              }}
            >
              <div className="flex items-center gap-3">
                <div
                  className="size-4 rounded-full border-2 flex items-center justify-center transition-colors shrink-0"
                  style={{
                    borderColor: isSelected
                      ? brandColor
                      : "var(--muted-foreground)",
                  }}
                >
                  {isSelected && (
                    <div
                      className="size-2 rounded-full"
                      style={{ backgroundColor: brandColor }}
                    />
                  )}
                </div>
                <span className="font-medium text-sm text-foreground">
                  {variant.name}
                </span>
                {isSoldOut && (
                  <span className="text-xs font-medium text-muted-foreground">
                    Sold out
                  </span>
                )}
              </div>

              <div className="flex items-center gap-2 font-mono text-sm font-semibold">
                <span>{formatMoney(vPrice, currency)}</span>
                {vOriginal > vPrice && (
                  <span className="text-xs font-normal line-through text-muted-foreground">
                    {formatMoney(vOriginal, currency)}
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
