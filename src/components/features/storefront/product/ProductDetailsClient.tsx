"use client";

import { useState, useMemo } from "react";
import { CheckIcon, ShoppingCart } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { RichTextContent } from "@/components/ui/rich-text-content";
import { richTextToPlainText } from "@/lib/rich-text";
import {
  usePublicLanding,
  usePublicProductDetail,
} from "@/hooks/use-storefront";
import { useCartStore } from "@/store/use-cart-store";
import { getBrandColor, getCurrencySymbol } from "@/lib/utils";
import { SUCCESS_COLOR } from "@/lib/constants";
import type {
  PublicLandingData,
  StorefrontProduct,
  StorefrontProductVariant,
} from "@/types/storefront";
import { getStoreBackgroundStyle } from "../shared/store-background";
import { StorefrontEmptyState } from "../shared/StorefrontEmptyState";
import { ProductImageGallery } from "./ProductImageGallery";
import { ProductVariantSelector } from "./ProductVariantSelector";
import { QuantityStepper } from "./QuantityStepper";
import { ProductShareButton } from "./ProductShareButton";
import { RelatedProductsSection } from "./RelatedProductsSection";
import { useStorefrontPath } from "@/components/features/storefront/shared/StorefrontBaseProvider";

interface ProductDetailsClientProps {
  storeSlug: string;
  productSlugOrId: string;
  initialLanding?: PublicLandingData | null;
  initialProduct?: StorefrontProduct | null;
}

export function ProductDetailsClient({
  storeSlug,
  productSlugOrId,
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
  } = usePublicProductDetail(storeSlug, productSlugOrId, {
    initialData: initialProduct,
  });

  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [selectedVariantId, setSelectedVariantId] = useState<string | null>(
    null,
  );
  const [quantity, setQuantity] = useState<number>(1);
  const [addedEffect, setAddedEffect] = useState(false);

  const addItem = useCartStore((state) => state.addItem);
  const safeBrandColor = getBrandColor(brandColor);
  const currencySymbol = getCurrencySymbol(currency);

  const imagesList = useMemo(() => {
    if (!product?.images || !Array.isArray(product.images)) return [];
    return product.images.map((img) =>
      typeof img === "string" ? img : img.url,
    );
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

  const handleAddToCart = () => {
    if (!product || isSoldOut) return;
    addItem(
      {
        productId: product.id,
        variantId: activeVariant?.id,
        name: product.name,
        variantName: activeVariant?.name,
        price: priceNum,
        image: activeImageUrl || undefined,
        storeSlug,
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
      style={getStoreBackgroundStyle(store)}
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

        {/* Right Column: Product Information & Actions */}
        <div className="space-y-6">
          {/* Header */}
          <div className="flex items-start justify-between gap-4">
            <h1 className="text-xl sm:text-2xl font-bold text-foreground">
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

          {/* Price */}
          <div className="flex items-baseline gap-3">
            <span
              className="text-2xl sm:text-3xl font-bold font-mono"
              style={{ color: safeBrandColor }}
            >
              {currencySymbol}{priceNum.toLocaleString()}
            </span>
            {priceNum < originalPriceNum && (
              <span className="text-base font-medium line-through text-muted-foreground font-mono">
                {currencySymbol}{originalPriceNum.toLocaleString()}
              </span>
            )}
          </div>

          <hr className="border-border/60" />

          <ProductVariantSelector
            variants={variants}
            activeVariantId={activeVariant?.id}
            onSelect={setSelectedVariantId}
            fallbackPrice={priceNum}
            originalPrice={originalPriceNum}
            brandColor={safeBrandColor}
            currencySymbol={currencySymbol}
          />

          <QuantityStepper quantity={quantity} onChange={setQuantity} />

          {/* Add to Cart Button */}
          {!store?.meta?.disableCheckout && (
            <div className="pt-4">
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
                    <ShoppingCart className="size-5" />
                    <span>Add {currencySymbol}{totalPrice.toLocaleString()}</span>
                  </>
                )}
              </Button>
            </div>
          )}
        </div>
      </div>

      {product.description && (
        <section aria-labelledby="product-description-heading" className="space-y-3">
          <h2
            id="product-description-heading"
            className="text-xs font-semibold uppercase tracking-wider text-muted-foreground"
          >
            Description
          </h2>
          <RichTextContent value={product.description} />
        </section>
      )}

      <RelatedProductsSection
        storeSlug={storeSlug}
        categoryId={product.categoryId || product.category?.id}
        excludeProductId={product.id}
        brandColor={brandColor}
        currency={currency}
      />
    </main>
  );
}
