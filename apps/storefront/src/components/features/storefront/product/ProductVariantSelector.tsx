"use client";

import type { StorefrontProductVariant } from "@ordexe/shared/types/storefront";
import { formatMoney } from "@ordexe/shared/lib/format";

interface ProductVariantSelectorProps {
  variants: StorefrontProductVariant[];
  activeVariantId: number | undefined;
  onSelect: (variantId: number) => void;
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
      <h3
        id="variant-label"
        className="text-xs font-semibold uppercase tracking-wider text-muted-foreground"
      >
        Select Option
      </h3>
      <div role="radiogroup" aria-labelledby="variant-label" className="space-y-2">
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
            <button
              type="button"
              role="radio"
              key={variant.id}
              aria-checked={isSelected}
              disabled={isSoldOut}
              onClick={() => onSelect(variant.id)}
              className={`w-full text-left flex items-center justify-between p-3.5 rounded-xl border transition-all gap-3 select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${isSoldOut ? "cursor-not-allowed opacity-60" : "cursor-pointer"}`}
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
            </button>
          );
        })}
      </div>
    </div>
  );
}
