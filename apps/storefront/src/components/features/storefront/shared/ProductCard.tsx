"use client";

import React, { useState } from "react";
import { PlusIcon, CheckIcon, ShoppingCart } from "lucide-react";
import { Button } from "@ordexe/ui/components/button";
import { Badge } from "@ordexe/ui/components/badge";
import { useCartStore, useStoreCartItems } from "@/store/use-cart-store";
import {
  STOREFRONT_SECTION_LAYOUT,
  type StorefrontSectionLayout,
  type StorefrontProduct,
  type StorefrontProductVariant,
} from "@ordexe/shared/types/storefront";
import { MediaImage } from "@ordexe/ui/components/media-image";
import Link from "next/link";
import { formatMoney, getBrandColor, perUnit } from "@ordexe/shared/lib/format";
import { DEFAULT_BRAND_COLOR, SUCCESS_COLOR } from "@ordexe/shared/lib/constants";
import { usePublicLanding } from "@ordexe/shared/storefront-api/hooks";
import { richTextToPlainText } from "@ordexe/shared/lib/rich-text";
import { useStorefrontPath } from "@/components/features/storefront/shared/StorefrontBaseProvider";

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
  layout = STOREFRONT_SECTION_LAYOUT.GRID,
  brandColor = DEFAULT_BRAND_COLOR,
  currency = "BDT",
}: ProductCardProps) {
  const sp = useStorefrontPath();
  const addItem = useCartStore((state) => state.addItem);
  const items = useStoreCartItems(storeSlug);
  const [addedEffect, setAddedEffect] = useState(false);
  const { store } = usePublicLanding(storeSlug);

  const safeBrandColor = getBrandColor(brandColor);

  const rawPrice = product.price ?? product.originalPrice ?? 0;
  const priceNum =
    typeof rawPrice === "number" ? rawPrice : Number(rawPrice) || 0;
  const originalPriceNum =
    typeof product.originalPrice === "number"
      ? product.originalPrice
      : Number(product.originalPrice) || 0;

  const firstImage =
    Array.isArray(product.images) && product.images.length
      ? typeof product.images[0] === "string"
        ? product.images[0]
        : product.images[0].url
      : null;

  const isSoldOut = Boolean(product.isSoldOut);

  // Check how many of this product are already in cart
  const cartQty = items
    .filter((i) => i.productId === product.publicId)
    .reduce((acc, curr) => acc + curr.quantity, 0);

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const defaultVariant =
      product.variants?.find((v) => !v.isSoldOut) ?? product.variants?.[0];

    const rawVariantPrice = defaultVariant?.price ?? rawPrice;
    const itemPrice =
      typeof rawVariantPrice === "number"
        ? rawVariantPrice
        : Number(rawVariantPrice) || 0;

    addItem({
      productId: product.publicId,
      variantId: defaultVariant?.publicId,
      name: product.name,
      variantName: defaultVariant?.name,
      price: itemPrice,
      image: firstImage || undefined,
      storeSlug,
      maxQuantity:
        (defaultVariant ? defaultVariant.stockLeft : product.stockLeft) ??
        undefined,
    });

    setAddedEffect(true);
    setTimeout(() => setAddedEffect(false), 600);
  };

  if (layout === STOREFRONT_SECTION_LAYOUT.LIST) {
    return (
      <Link
        href={sp(`/products/${product.slug || product.publicId}`)}
        className="flex items-center justify-between gap-3 border-b border-border pb-4 mb-4 last:border-0"
      >
        <div className="flex items-center gap-3 min-w-0 flex-1">
          {/* Thumbnail */}
          <div className="size-25 sm:size-30 rounded-xl bg-subtle overflow-hidden shrink-0 flex items-center justify-center border border-border relative">
            {firstImage ? (
              <MediaImage
                src={firstImage}
                alt={product.name}
                fill
                sizes="(max-width: 640px) 100px, 120px"
                className="object-cover group-hover:scale-105 transition-transform duration-300"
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

          <div className="min-w-0 flex-1 space-y-1">
            <h4 className="font-semibold text-sm sm:text-base text-foreground truncate">
              {product.name}
            </h4>
            {product.description && (
              <p className="text-xs max-w-sm text-muted-foreground line-clamp-1 sm:line-clamp-2">
                {richTextToPlainText(product.description)}
              </p>
            )}

            <p
              className="font-semibold text-sm sm:text-base"
              style={{ color: safeBrandColor }}
            >
              {formatMoney(priceNum, currency)}
              <span className="ms-1 text-xs font-medium text-muted-foreground">
                {perUnit(product.unitValue, product.unit)}
              </span>
            </p>
          </div>
        </div>

        {/* Action Button */}
        {!store?.meta?.disableCheckout && isSoldOut && <SoldOutLabel />}
        {!store?.meta?.disableCheckout && !isSoldOut && (
          <Button
            onClick={handleAddToCart}
            size="sm"
            className="gap-1 shrink-0"
            style={{
              backgroundColor: addedEffect ? SUCCESS_COLOR : safeBrandColor,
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
        )}
      </Link>
    );
  }

  // GRID View
  return (
    <Link
      href={sp(`/products/${product.slug || product.publicId}`)}
      className="rounded-2xl overflow-hidden h-full block"
    >
      {/* Image Header */}
      <div className="aspect-square w-full bg-subtle rounded-2xl overflow-hidden relative flex items-center justify-center ">
        {firstImage ? (
          <MediaImage
            src={firstImage}
            alt={product.name}
            fill
            sizes="(max-width: 640px) 50vw, 300px"
            className="size-full object-cover"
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
      <div className=" py-4 flex flex-col flex-1 justify-between gap-3">
        <div className="space-y-1 min-w-0">
          <h4 className="font-medium text-base text-foreground line-clamp-1">
            {product.name}
          </h4>
        </div>

        <p
          className="font-semibold text-sm sm:text-base truncate flex items-center justify-between"
          style={{ color: safeBrandColor }}
        >
          <span>
            {formatMoney(priceNum, currency)}
            <span className="ms-1 text-xs font-medium text-muted-foreground">
              {perUnit(product.unitValue, product.unit)}
            </span>
          </span>
          {priceNum < originalPriceNum && (
            <span className="text-sm font-normal line-through text-muted-foreground ms-3">
              {formatMoney(originalPriceNum, currency)}
            </span>
          )}
        </p>
        {!store?.meta?.disableCheckout && isSoldOut && <SoldOutLabel />}
        {!store?.meta?.disableCheckout && !isSoldOut && (
          <Button
            onClick={handleAddToCart}
            size="sm"
            className="gap-1 shrink-0"
            style={{
              backgroundColor: addedEffect ? SUCCESS_COLOR : safeBrandColor,
              color: "#FFFFFF",
            }}
          >
            {addedEffect ? (
              <CheckIcon className="size-4 animate-in zoom-in" />
            ) : (
              <>
                <ShoppingCart className="size-4" />
                <span>Add</span>
              </>
            )}
          </Button>
        )}
      </div>
    </Link>
  );
}

/**
 * Stands in for the add button. Not a disabled button: the card is a link,
 * and tapping the label should still open the product.
 */
function SoldOutLabel() {
  return (
    <span className="inline-flex h-8 shrink-0 items-center justify-center rounded-md bg-muted px-3 text-sm font-medium text-muted-foreground">
      Sold out
    </span>
  );
}
