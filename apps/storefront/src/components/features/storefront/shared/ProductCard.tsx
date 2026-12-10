import Link from "next/link";
import { MediaImage } from "@ordexe/ui/components/media-image";
import { formatMoney, getBrandColor, perUnit } from "@ordexe/shared/lib/format";
import { DEFAULT_BRAND_COLOR } from "@ordexe/shared/lib/constants";
import { richTextToPlainText } from "@ordexe/shared/lib/rich-text";
import {
  STOREFRONT_SECTION_LAYOUT,
  type StorefrontProduct,
  type StorefrontSectionLayout,
} from "@ordexe/shared/types/storefront";
import { AddToBagButton, InBagBadge } from "./ProductCardBag";

/** Where a product lives in its store; the caller adds the store's base. */
export const productPath = (product: StorefrontProduct) =>
  `/products/${product.slug || product.publicId}`;

interface ProductCardProps {
  storeSlug: string;
  product: StorefrontProduct;
  /** The product's address, built with the store's base. */
  href: string;
  layout?: StorefrontSectionLayout;
  brandColor?: string;
  currency?: string;
  /** The store is closed for orders: no add button. */
  disableCheckout?: boolean;
}

// No "use client": the page's server components render the card, and only the
// bag parts (ProductCardBag) reach the browser.
export function ProductCard({
  storeSlug,
  product,
  href,
  layout = STOREFRONT_SECTION_LAYOUT.GRID,
  brandColor = DEFAULT_BRAND_COLOR,
  currency = "BDT",
  disableCheckout = false,
}: ProductCardProps) {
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

  // What the add button puts in the bag: the first option in stock, if any.
  const defaultVariant =
    product.variants?.find((v) => !v.isSoldOut) ?? product.variants?.[0];
  const rawLinePrice = defaultVariant?.price ?? rawPrice;
  const addToBag = !disableCheckout && !isSoldOut && (
    <AddToBagButton
      line={{
        productId: product.publicId,
        variantId: defaultVariant?.publicId,
        name: product.name,
        variantName: defaultVariant?.name,
        price:
          typeof rawLinePrice === "number"
            ? rawLinePrice
            : Number(rawLinePrice) || 0,
        image: firstImage || undefined,
        storeSlug,
        maxQuantity:
          (defaultVariant ? defaultVariant.stockLeft : product.stockLeft) ??
          undefined,
      }}
      layout={layout}
      color={safeBrandColor}
    />
  );

  if (layout === STOREFRONT_SECTION_LAYOUT.LIST) {
    return (
      <Link
        href={href}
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
            <InBagBadge
              storeSlug={storeSlug}
              productId={product.publicId}
              layout={layout}
            />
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
        {!disableCheckout && isSoldOut && <SoldOutLabel />}
        {addToBag}
      </Link>
    );
  }

  // GRID View
  return (
    <Link href={href} className="rounded-2xl overflow-hidden h-full block">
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
        <InBagBadge
          storeSlug={storeSlug}
          productId={product.publicId}
          layout={layout}
        />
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
        {!disableCheckout && isSoldOut && <SoldOutLabel />}
        {addToBag}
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
