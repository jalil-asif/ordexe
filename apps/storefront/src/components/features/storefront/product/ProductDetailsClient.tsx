"use client";

import { useState, useMemo } from "react";
import { CheckIcon, ChevronUp, Info } from "lucide-react";
import { cn } from "@ordexe/ui/lib/utils";
import { Button } from "@ordexe/ui/components/button";
import { Skeleton } from "@ordexe/ui/components/skeleton";
import { richTextToPlainText } from "@ordexe/shared/lib/rich-text";
import {
  usePublicLanding,
  usePublicProductDetail,
} from "@ordexe/shared/storefront-api/hooks";
import { MAX_CART_QUANTITY, useCartStore } from "@/store/use-cart-store";
import { formatMoney, getBrandColor, perUnit } from "@ordexe/shared/lib/format";
import { SUCCESS_COLOR } from "@ordexe/shared/lib/constants";
import type {
  PublicLandingData,
  StorefrontProduct,
  StorefrontProductVariant,
} from "@ordexe/shared/types/storefront";
import { StorefrontEmptyState } from "../shared/StorefrontEmptyState";
import { ProductDescription } from "./ProductDescription";
import { ProductImageGallery } from "./ProductImageGallery";
import { ProductLinks } from "./ProductLinks";
import { ProductVariantSelector } from "./ProductVariantSelector";
import { QuantityStepper } from "./QuantityStepper";
import { ProductShareButton } from "./ProductShareButton";
import { RelatedProductsSection } from "./RelatedProductsSection";
import { useStorefrontPath } from "@/components/features/storefront/shared/StorefrontBaseProvider";

interface ProductDetailsClientProps {
  storeSlug: string;
  productSlugOrPublicId: string;
  initialLanding?: PublicLandingData | null;
  initialProduct?: StorefrontProduct | null;
}

export function ProductDetailsClient({
  storeSlug,
  productSlugOrPublicId,
  initialLanding,
  initialProduct,
}: ProductDetailsClientProps) {
  const sp = useStorefrontPath();
  const {
    store,
    brandColor,
    currency,
    isLoading: isLandingLoading,
  } = usePublicLanding(storeSlug, { initialData: initialLanding });

  const {
    data: product,
    isLoading: isProductLoading,
    isError: isProductError,
  } = usePublicProductDetail(storeSlug, productSlugOrPublicId, {
    initialData: initialProduct,
  });

  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [selectedVariantId, setSelectedVariantId] = useState<number | null>(
    null,
  );
  const [quantity, setQuantity] = useState<number>(1);
  const [addedEffect, setAddedEffect] = useState(false);

  const addItem = useCartStore((state) => state.addItem);
  const safeBrandColor = getBrandColor(brandColor);

  // The product's images, then its variants' (each once).
  const imagesList = useMemo(() => {
    const own = (product?.images ?? []).map((img) =>
      typeof img === "string" ? img : img.url,
    );
    const ofVariants = (product?.variants ?? []).flatMap((v) =>
      v.image ? [v.image] : [],
    );
    return [...new Set([...own, ...ofVariants])];
  }, [product]);

  const activeImageUrl = imagesList[activeImageIdx] || null;

  const variants = useMemo(() => {
    return product?.variants || [];
  }, [product]);

  const activeVariant: StorefrontProductVariant | undefined = useMemo(() => {
    if (variants.length === 0) return undefined;
    const firstInStock = variants.find((v) => !v.isSoldOut) ?? variants[0];
    if (selectedVariantId) {
      return variants.find((v) => v.id === selectedVariantId) || firstInStock;
    }
    return firstInStock;
  }, [variants, selectedVariantId]);

  const isSoldOut = Boolean(product?.isSoldOut || activeVariant?.isSoldOut);
  // Units left of the chosen option, when few: the most the shopper may pick.
  const stockLeft =
    (activeVariant ? activeVariant.stockLeft : product?.stockLeft) ?? undefined;
  const maxQuantity = Math.min(MAX_CART_QUANTITY, stockLeft ?? MAX_CART_QUANTITY);

  // Choosing a variant shows its image, when it has one.
  const selectVariant = (variantId: number) => {
    setSelectedVariantId(variantId);
    const variant = variants.find((v) => v.id === variantId);
    setQuantity((q) => Math.min(q, variant?.stockLeft ?? MAX_CART_QUANTITY));
    const image = variant?.image;
    const index = image ? imagesList.indexOf(image) : -1;
    if (index >= 0) setActiveImageIdx(index);
  };

  const rawPrice =
    activeVariant?.price ?? product?.price ?? product?.originalPrice ?? 0;
  const priceNum =
    typeof rawPrice === "number" ? rawPrice : Number(rawPrice) || 0;

  const rawOriginalPrice = product?.originalPrice ?? 0;
  const originalPriceNum =
    typeof rawOriginalPrice === "number"
      ? rawOriginalPrice
      : Number(rawOriginalPrice) || 0;

  const totalPrice = priceNum * quantity;
  const links = product?.links ?? [];

  // The page shows the range its options span; the button, the chosen one's.
  const variantPrices = variants.map((v) => Number(v.price) || 0);
  const lowPrice = variantPrices.length ? Math.min(...variantPrices) : priceNum;
  const highPrice = variantPrices.length ? Math.max(...variantPrices) : priceNum;

  const handleAddToCart = () => {
    if (!product || isSoldOut) return;
    addItem(
      {
        productId: product.publicId,
        variantId: activeVariant?.publicId,
        name: product.name,
        variantName: activeVariant?.name,
        price: priceNum,
        image: activeVariant?.image || activeImageUrl || undefined,
        storeSlug,
        maxQuantity: stockLeft,
      },
      quantity,
    );

    setAddedEffect(true);
    setTimeout(() => setAddedEffect(false), 800);
  };

  if (isLandingLoading || isProductLoading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-6 w-full space-y-8">
        <Skeleton className="h-6 w-24 rounded-lg" />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <Skeleton className="aspect-square w-full rounded-2xl" />
          <div className="space-y-6">
            <Skeleton className="h-8 w-3/4 rounded-xl" />
            <Skeleton className="h-6 w-1/3 rounded-xl" />
            <Skeleton className="h-24 w-full rounded-xl" />
            <Skeleton className="h-14 w-full rounded-2xl" />
          </div>
        </div>
      </div>
    );
  }

  if (isProductError || !product) {
    return (
      <StorefrontEmptyState
        icon="🛍️"
        title="Product Not Found"
        description="This product might be unavailable or the link has expired."
        backHref={sp()}
      />
    );
  }

  return (
    <main
      className="max-w-4xl mx-auto px-4 py-6 w-full flex-1 space-y-12 pb-28"
    >
      {/* Main Details Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 sm:gap-10 items-start">
        <ProductImageGallery
          productName={product.name}
          images={imagesList}
          activeIndex={activeImageIdx}
          onSelect={setActiveImageIdx}
          brandColor={safeBrandColor}
        />

        {/* Right Column: Product Information & Actions. Beside the gallery
            and the links on wide screens; links come after it on phones. */}
        <div className={cn("space-y-5", links.length > 0 && "md:row-span-2")}>
          <div className="space-y-2">
            <div className="flex items-start justify-between gap-4">
              <h1 className="text-lg sm:text-xl font-medium text-foreground">
                {product.name}
              </h1>
              <ProductShareButton
                title={product.name}
                text={
                  richTextToPlainText(product.description, 200) ||
                  "Check out this product!"
                }
              />
            </div>

            <div className="flex flex-col gap-3">
              {/* Phones read the description first, then the price. */}
              <div className="order-last md:order-first flex items-baseline gap-2 font-mono">
                <span
                  className="text-lg font-bold"
                  style={{ color: safeBrandColor }}
                >
                  {formatMoney(lowPrice, currency)}
                  {highPrice > lowPrice &&
                    ` - ${formatMoney(highPrice, currency)}`}
                </span>
                {product.unit && (
                  <span className="text-xs font-medium text-muted-foreground">
                    {perUnit(product.unitValue, product.unit)}
                  </span>
                )}
                {variants.length === 0 && priceNum < originalPriceNum && (
                  <span className="text-sm line-through text-muted-foreground">
                    {formatMoney(originalPriceNum, currency)}
                  </span>
                )}
              </div>
              {product.description && (
                <ProductDescription value={product.description} />
              )}
            </div>
          </div>

          <div className="divide-y divide-border border-y border-border">
            {variants.length > 0 && (
              <div className="py-3">
                <ProductVariantSelector
                  variants={variants}
                  activeVariantId={activeVariant?.id}
                  onSelect={selectVariant}
                  fallbackPrice={priceNum}
                  originalPrice={originalPriceNum}
                  brandColor={safeBrandColor}
                  currency={currency}
                />
              </div>
            )}
            <div className="py-4">
              <QuantityStepper
                quantity={quantity}
                onChange={setQuantity}
                max={maxQuantity}
                // Variants tell theirs in their own rows.
                stockLeft={product.stockLeft}
              />
            </div>
          </div>

          {/* Add to Cart Button: pinned to the bottom on phones. */}
          {!store?.meta?.disableCheckout && (
            <div className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-background/95 p-4 backdrop-blur-md md:static md:z-auto md:border-0 md:bg-transparent md:p-0 md:backdrop-blur-none">
              <Button
                type="button"
                onClick={handleAddToCart}
                disabled={isSoldOut}
                size="lg"
                className="w-full"
                style={
                  isSoldOut
                    ? undefined
                    : {
                        backgroundColor: addedEffect
                          ? SUCCESS_COLOR
                          : safeBrandColor,
                        color: "#fff",
                      }
                }
                variant={isSoldOut ? "secondary" : "default"}
              >
                {isSoldOut ? (
                  <span>Sold out</span>
                ) : addedEffect ? (
                  <>
                    <CheckIcon className="size-5 animate-in zoom-in" />
                    <span>Added to bag</span>
                  </>
                ) : (
                  <>
                    <span>Add</span>
                    <span className="font-mono">
                      {formatMoney(totalPrice, currency)}
                    </span>
                  </>
                )}
              </Button>
            </div>
          )}
        </div>

        {links.length > 0 && (
          // Under the photos on wide screens; on phones, under a heading
          // that folds them away.
          <details open className="group">
            <summary className="mb-3 flex cursor-pointer list-none items-center justify-between text-sm text-muted-foreground md:hidden [&::-webkit-details-marker]:hidden">
              <span className="flex items-center gap-2">
                <Info className="size-4" />
                More info
              </span>
              <ChevronUp className="size-4 rotate-180 transition-transform group-open:rotate-0" />
            </summary>
            <ProductLinks links={links} />
          </details>
        )}
      </div>

      <RelatedProductsSection
        storeSlug={storeSlug}
        categoryId={product.categories?.[0]?.publicId}
        excludeProductId={product.id}
        brandColor={brandColor}
        currency={currency}
        disableCheckout={store?.meta?.disableCheckout}
      />
    </main>
  );
}
