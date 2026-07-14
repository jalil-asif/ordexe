"use client";

import React, { useState, useMemo } from "react";
import Link from "next/link";
import { ChevronLeft, CheckIcon, ShoppingCart } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  usePublicLanding,
  usePublicProductDetail,
} from "@/hooks/use-storefront";
import { useCartStore } from "@/store/use-cart-store";
import { getBrandColor } from "@/lib/utils";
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
    if (selectedVariantId) {
      return variants.find((v) => v.id === selectedVariantId) || variants[0];
    }
    return variants[0];
  }, [variants, selectedVariantId]);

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
    if (!product) return;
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
        backHref={`/${storeSlug}`}
      />
    );
  }

  return (
    <main
      className="max-w-4xl mx-auto px-4 py-6 w-full flex-1 space-y-12 pb-28"
      style={getStoreBackgroundStyle(store)}
    >
      {/* Back Button */}
      <div className="flex items-center justify-between">
        <Link
          href={`/${storeSlug}`}
          className="inline-flex items-center gap-1 text-sm font-semibold text-muted-foreground hover:text-foreground transition-colors group"
        >
          <ChevronLeft className="size-4 group-hover:-translate-x-0.5 transition-transform" />
          <span>Back</span>
        </Link>
      </div>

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
              text={product.description || "Check out this product!"}
            />
          </div>

          {/* Price */}
          <div className="flex items-baseline gap-3">
            <span
              className="text-2xl sm:text-3xl font-bold font-mono"
              style={{ color: safeBrandColor }}
            >
              ৳{priceNum.toLocaleString()}
            </span>
            {priceNum < originalPriceNum && (
              <span className="text-base font-medium line-through text-muted-foreground font-mono">
                ৳{originalPriceNum.toLocaleString()}
              </span>
            )}
          </div>

          <hr className="border-border/60" />

          {/* Description */}
          {product.description && (
            <div className="space-y-1.5">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Description
              </h3>
              <p className="text-sm text-foreground/90 leading-relaxed whitespace-pre-wrap">
                {product.description}
              </p>
            </div>
          )}

          <ProductVariantSelector
            variants={variants}
            activeVariantId={activeVariant?.id}
            onSelect={setSelectedVariantId}
            fallbackPrice={priceNum}
            originalPrice={originalPriceNum}
            brandColor={safeBrandColor}
          />

          <QuantityStepper quantity={quantity} onChange={setQuantity} />

          {/* Add to Cart Button */}
          <div className="pt-4">
            <Button
              type="button"
              onClick={handleAddToCart}
              size="lg"
              className="w-full h-14 text-base font-bold rounded-2xl shadow-md cursor-pointer transition-all gap-2"
              style={{
                backgroundColor: addedEffect ? "#10B981" : safeBrandColor,
                color: "#FFFFFF",
              }}
            >
              {addedEffect ? (
                <>
                  <CheckIcon className="size-5 animate-in zoom-in" />
                  <span>Added to bag</span>
                </>
              ) : (
                <>
                  <ShoppingCart className="size-5" />
                  <span>Add ৳{totalPrice.toLocaleString()}</span>
                </>
              )}
            </Button>
          </div>
        </div>
      </div>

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
