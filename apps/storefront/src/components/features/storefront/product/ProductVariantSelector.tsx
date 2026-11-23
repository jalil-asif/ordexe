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
    <div role="radiogroup" aria-label="Options" className="space-y-1">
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
            className="w-full flex items-center justify-between gap-3 py-2 text-left select-none rounded-lg cursor-pointer disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <span className="flex items-center gap-3">
              {/* A ring that thickens when chosen. */}
              <span
                className={`size-5 shrink-0 rounded-full transition-all ${isSelected ? "border-[6px]" : "border-2"}`}
                style={{
                  borderColor: isSelected ? brandColor : "var(--muted-foreground)",
                }}
              />
              <span className="flex flex-col items-start gap-1">
                <span className="text-sm text-foreground">{variant.name}</span>
                {(isSoldOut || Boolean(variant.stockLeft)) && (
                  <span className="rounded-md bg-muted px-1.5 py-0.5 text-xs text-muted-foreground">
                    {isSoldOut ? "Sold out" : `${variant.stockLeft} left`}
                  </span>
                )}
              </span>
            </span>

            <span className="text-right font-mono leading-tight">
              <span className="block text-sm font-semibold text-foreground">
                {formatMoney(vPrice, currency)}
              </span>
              {vOriginal > vPrice && (
                <span className="block text-xs line-through text-muted-foreground">
                  {formatMoney(vOriginal, currency)}
                </span>
              )}
            </span>
          </button>
        );
      })}
    </div>
  );
}
