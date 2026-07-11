"use client";

import React, { useState } from "react";
import { PlusIcon, CheckIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useCartStore, useStoreCartItems } from "@/store/use-cart-store";
import type {
  StorefrontSectionLayout,
  StorefrontProduct,
  StorefrontProductVariant,
} from "@/types/storefront";

export type ProductVariant = StorefrontProductVariant;

interface ProductCardProps {
  storeSlug: string;
  product: StorefrontProduct;
  layout?: StorefrontSectionLayout;
  brandColor?: string;
  currency?: string;
}

export function ProductCard({
  storeSlug,
  product,
  layout = "GRID",
  brandColor = "#10B981",
  currency = "BDT",
}: ProductCardProps) {
  const addItem = useCartStore((state) => state.addItem);
  const items = useStoreCartItems(storeSlug);
  const [addedEffect, setAddedEffect] = useState(false);

  const safeBrandColor =
    brandColor &&
    (brandColor.startsWith("#") ||
      brandColor.startsWith("rgb") ||
      brandColor.startsWith("hsl"))
      ? brandColor
      : "#10B981";

  const rawPrice = product.price ?? product.basePrice ?? 0;
  const priceNum =
    typeof rawPrice === "number" ? rawPrice : Number(rawPrice) || 0;

  const firstImage =
    Array.isArray(product.images) && product.images.length > 0
      ? typeof product.images[0] === "string"
        ? product.images[0]
        : product.images[0].url
      : null;

  // Check how many of this product are already in cart
  const cartQty = items
    .filter((i) => i.productId === product.id)
    .reduce((acc, curr) => acc + curr.quantity, 0);

  const handleAddToCart = (e: React.MouseEvent) => {
    e.stopPropagation();
    const defaultVariant =
      product.variants && product.variants.length > 0
        ? product.variants[0]
        : undefined;

    const rawVariantPrice = defaultVariant?.price ?? rawPrice;
    const itemPrice =
      typeof rawVariantPrice === "number"
        ? rawVariantPrice
        : Number(rawVariantPrice) || 0;

    addItem({
      productId: product.id,
      variantId: defaultVariant?.id,
      name: product.name,
      variantName: defaultVariant?.name,
      price: itemPrice,
      image: firstImage || undefined,
      storeSlug,
    });

    setAddedEffect(true);
    setTimeout(() => setAddedEffect(false), 600);
  };

  if (layout === "LIST") {
    return (
      <div className="flex items-center justify-between gap-3 p-3 rounded-2xl border border-border bg-card hover:border-primary/50 transition-all shadow-2xs group">
        <div className="flex items-center gap-3 min-w-0 flex-1">
          {/* Thumbnail */}
          <div className="size-16 sm:size-20 rounded-xl bg-subtle overflow-hidden shrink-0 flex items-center justify-center border border-border relative">
            {firstImage ? (
              <img
                src={firstImage}
                alt={product.name}
                className="size-full object-cover group-hover:scale-105 transition-transform duration-300"
              />
            ) : (
              <span className="text-xl">🛍️</span>
            )}
            {cartQty > 0 && (
              <Badge
                variant="secondary"
                className="absolute top-1 right-1 px-1.5 py-0 text-[10px] font-mono font-semibold"
              >
                {cartQty}
              </Badge>
            )}
          </div>

          {/* Details */}
          <div className="min-w-0 flex-1 space-y-1">
            <h4 className="font-semibold text-sm sm:text-base text-foreground truncate">
              {product.name}
            </h4>
            {product.description && (
              <p className="text-xs text-muted-foreground line-clamp-1">
                {product.description}
              </p>
            )}
            <p
              className="font-semibold text-sm sm:text-base"
              style={{ color: safeBrandColor }}
            >
              {priceNum.toLocaleString()} {currency}
            </p>
          </div>
        </div>

        {/* Action Button */}
        <Button
          onClick={handleAddToCart}
          size="sm"
          className="gap-1 shrink-0"
          style={{
            backgroundColor: addedEffect ? "#10B981" : safeBrandColor,
            color: "#FFFFFF",
          }}
        >
          {addedEffect ? (
            <>
              <CheckIcon className="size-4 animate-in zoom-in" />
              <span>Added</span>
            </>
          ) : (
            <>
              <PlusIcon className="size-4" />
              <span>Add</span>
            </>
          )}
        </Button>
      </div>
    );
  }

  // GRID View
  return (
    <div className="flex flex-col rounded-2xl border border-border bg-card overflow-hidden hover:border-primary/50 transition-all shadow-2xs group">
      {/* Image Header */}
      <div className="aspect-square w-full bg-subtle overflow-hidden relative flex items-center justify-center border-b border-border">
        {firstImage ? (
          <img
            src={firstImage}
            alt={product.name}
            className="size-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
        ) : (
          <span className="text-3xl">🛍️</span>
        )}
        {cartQty > 0 && (
          <Badge
            variant="secondary"
            className="absolute top-2 right-2 px-1.5 py-0.5 text-xs font-mono font-semibold"
          >
            {cartQty} in bag
          </Badge>
        )}
      </div>

      {/* Card Content */}
      <div className="p-3.5 flex flex-col flex-1 justify-between gap-3">
        <div className="space-y-1 min-w-0">
          <h4 className="font-semibold text-sm sm:text-base text-foreground line-clamp-1">
            {product.name}
          </h4>
          {product.description && (
            <p className="text-xs text-muted-foreground line-clamp-2">
              {product.description}
            </p>
          )}
        </div>

        <div className="flex items-center justify-between gap-2 pt-1">
          <p
            className="font-semibold text-sm sm:text-base truncate"
            style={{ color: safeBrandColor }}
          >
            {priceNum.toLocaleString()} {currency}
          </p>

          <Button
            onClick={handleAddToCart}
            size="sm"
            className="gap-1 shrink-0"
            style={{
              backgroundColor: addedEffect ? "#10B981" : safeBrandColor,
              color: "#FFFFFF",
            }}
          >
            {addedEffect ? (
              <CheckIcon className="size-4 animate-in zoom-in" />
            ) : (
              <>
                <PlusIcon className="size-4" />
                <span>Add</span>
              </>
            )}
          </Button>
        </div>
      </div>
    </div>
  );
}
