"use client";

import React, { useState, useMemo } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  ChevronLeft,
  Share2,
  CheckIcon,
  PlusIcon,
  MinusIcon,
  ShoppingCart,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  usePublicLanding,
  usePublicProductDetail,
  usePublicProducts,
} from "@/hooks/use-storefront";
import { useCartStore } from "@/store/use-cart-store";
import { ProductCard } from "@/components/features/storefront/ProductCard";
import { getBrandColor } from "@/lib/utils";
import type { StorefrontProductVariant } from "@/types/storefront";
import { Swiper, SwiperSlide } from "swiper/react";
import { Navigation, FreeMode } from "swiper/modules";
import "swiper/css";
import "swiper/css/navigation";
import "swiper/css/free-mode";

interface ProductDetailsClientProps {
  storeSlug: string;
  productSlugOrId: string;
}

export function ProductDetailsClient({
  storeSlug,
  productSlugOrId,
}: ProductDetailsClientProps) {
  const {
    store,
    brandColor,
    currency,
    isLoading: isLandingLoading,
  } = usePublicLanding(storeSlug);

  const {
    data: product,
    isLoading: isProductLoading,
    isError: isProductError,
  } = usePublicProductDetail(storeSlug, productSlugOrId);

  // Fetch related products from the same category if categoryId exists
  const categoryIdToFetch = product?.categoryId || product?.category?.id;
  const { data: relatedProductsResponse } = usePublicProducts(storeSlug, {
    categoryId: categoryIdToFetch,
  });

  const relatedProducts = useMemo(() => {
    const list = relatedProductsResponse?.data || [];
    if (!product) return [];
    return list.filter((p) => p.id !== product.id);
  }, [relatedProductsResponse, product]);

  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [selectedVariantId, setSelectedVariantId] = useState<string | null>(
    null,
  );
  const [quantity, setQuantity] = useState<number>(1);
  const [addedEffect, setAddedEffect] = useState(false);
  const [shareToast, setShareToast] = useState(false);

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

  const handleShare = async () => {
    const shareData = {
      title: product?.name || "Product Details",
      text: product?.description || "Check out this product!",
      url: window.location.href,
    };

    if (
      navigator.share &&
      navigator.canShare &&
      navigator.canShare(shareData)
    ) {
      try {
        await navigator.share(shareData);
      } catch {
        // Ignore share cancellation
      }
    } else {
      try {
        await navigator.clipboard.writeText(window.location.href);
        setShareToast(true);
        setTimeout(() => setShareToast(false), 2000);
      } catch {
        // Fallback or ignore
      }
    }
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
      <div className="max-w-4xl mx-auto px-4 py-16 w-full text-center space-y-3">
        <div className="h-16 w-16 rounded-full bg-subtle flex items-center justify-center text-2xl mx-auto">
          🛍️
        </div>
        <h2 className="text-lg font-bold text-foreground">Product Not Found</h2>
        <p className="text-xs text-muted-foreground max-w-sm mx-auto">
          This product might be unavailable or the link has expired.
        </p>
        <div className="pt-2">
          <Link
            href={`/${storeSlug}`}
            className="inline-flex items-center gap-1.5 text-xs font-semibold px-4 py-2 rounded-xl bg-card border border-border hover:border-primary/50 transition-colors"
          >
            <ChevronLeft className="size-4" />
            Back to store
          </Link>
        </div>
      </div>
    );
  }

  return (
    <main
      className="max-w-4xl mx-auto px-4 py-6 w-full flex-1 space-y-12 pb-28"
      style={{
        backgroundColor:
          store?.backgroundColor === "slate"
            ? "#0f172a"
            : store?.backgroundColor === "zinc"
              ? "#18181b"
              : undefined,
      }}
    >
      {/* Back Button & Share */}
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
        {/* Left Column: Image & Thumbnails */}
        <div className="space-y-4">
          <div className="aspect-square w-full rounded-2xl bg-subtle/40 border border-border flex items-center justify-center overflow-hidden relative shadow-2xs">
            {activeImageUrl ? (
              <Image
                src={activeImageUrl}
                alt={product.name}
                fill
                className="object-cover transition-transform duration-500 hover:scale-105"
                priority
              />
            ) : (
              <span className="text-6xl">🛍️</span>
            )}
          </div>

          {/* Thumbnails */}
          <div className="flex items-center gap-2.5 overflow-x-auto pb-1">
            {imagesList.length > 0 ? (
              imagesList.map((imgUrl, idx) => {
                const isSelected = idx === activeImageIdx;
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setActiveImageIdx(idx)}
                    className="size-14 sm:size-16 rounded-xl border-2 overflow-hidden relative shrink-0 transition-all cursor-pointer bg-subtle/30"
                    style={{
                      borderColor: isSelected ? safeBrandColor : "transparent",
                      opacity: isSelected ? 1 : 0.6,
                    }}
                  >
                    <Image
                      src={imgUrl}
                      alt={`${product.name} thumbnail ${idx + 1}`}
                      fill
                      className="object-cover"
                    />
                  </button>
                );
              })
            ) : (
              <div
                className="size-14 sm:size-16 rounded-xl border-2 overflow-hidden relative shrink-0 flex items-center justify-center bg-subtle/30"
                style={{ borderColor: safeBrandColor }}
              >
                <span className="text-2xl">🛍️</span>
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Product Information & Actions */}
        <div className="space-y-6">
          {/* Header */}
          <div className="flex items-start justify-between gap-4">
            <h1 className="text-xl sm:text-2xl font-bold text-foreground">
              {product.name}
            </h1>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={handleShare}
              className="size-9 shrink-0 text-muted-foreground hover:text-foreground cursor-pointer relative"
              title="Share product"
            >
              <Share2 className="size-4.5" />
              {shareToast && (
                <span className="absolute -bottom-8 right-0 bg-foreground text-background text-[10px] px-2 py-0.5 rounded shadow font-semibold whitespace-nowrap animate-in fade-in">
                  Link copied!
                </span>
              )}
            </Button>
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

          {/* Variants Selector */}
          {variants.length > 0 && (
            <div className="space-y-3 pt-2">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Select Option
              </h3>
              <div className="space-y-2">
                {variants.map((variant) => {
                  const isSelected = activeVariant?.id === variant.id;
                  const vPrice =
                    typeof variant.price === "number"
                      ? variant.price
                      : Number(variant.price) || priceNum;

                  return (
                    <div
                      key={variant.id}
                      onClick={() => setSelectedVariantId(variant.id)}
                      className="flex items-center justify-between p-3.5 rounded-xl border cursor-pointer transition-all gap-3 select-none"
                      style={{
                        borderColor: isSelected
                          ? safeBrandColor
                          : "var(--border)",
                        backgroundColor: isSelected
                          ? `${safeBrandColor}12`
                          : "var(--card)",
                      }}
                    >
                      <div className="flex items-center gap-3">
                        <div
                          className="size-4 rounded-full border-2 flex items-center justify-center transition-colors shrink-0"
                          style={{
                            borderColor: isSelected
                              ? safeBrandColor
                              : "var(--muted-foreground)",
                          }}
                        >
                          {isSelected && (
                            <div
                              className="size-2 rounded-full"
                              style={{ backgroundColor: safeBrandColor }}
                            />
                          )}
                        </div>
                        <span className="font-medium text-sm text-foreground">
                          {variant.name}
                        </span>
                      </div>

                      <div className="flex items-center gap-2 font-mono text-sm font-semibold">
                        <span>৳{vPrice.toLocaleString()}</span>
                        {originalPriceNum > vPrice && (
                          <span className="text-xs font-normal line-through text-muted-foreground">
                            ৳{originalPriceNum.toLocaleString()}
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Quantity Selector */}
          <div className="space-y-2 pt-2">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Quantity
            </h3>
            <div className="flex items-center justify-between p-2 sm:p-2.5 rounded-xl border border-border bg-card">
              <span className="text-sm font-semibold text-foreground px-2">
                Select Quantity
              </span>
              <div className="flex items-center gap-1">
                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  className="size-8 rounded-lg cursor-pointer"
                  disabled={quantity <= 1}
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                >
                  <MinusIcon className="size-3.5" />
                </Button>
                <span className="w-10 text-center font-mono font-bold text-base">
                  {quantity}
                </span>
                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  className="size-8 rounded-lg cursor-pointer"
                  onClick={() => setQuantity((q) => q + 1)}
                >
                  <PlusIcon className="size-3.5" />
                </Button>
              </div>
            </div>
          </div>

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

      {/* Related Products Section (You may also like) */}
      {relatedProducts.length > 0 && (
        <section className="space-y-4 pt-10 border-t border-border/80">
          <div className="flex items-center justify-between">
            <h2 className="text-lg sm:text-xl font-bold text-foreground">
              You may also like
            </h2>
            <span className="text-xs font-semibold px-2 py-1 rounded-full bg-subtle text-muted-foreground border border-border">
              {relatedProducts.length}{" "}
              {relatedProducts.length === 1 ? "item" : "items"}
            </span>
          </div>

          {relatedProducts.length <= 4 ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 sm:gap-4">
              {relatedProducts.map((p) => (
                <ProductCard
                  key={p.id}
                  storeSlug={storeSlug}
                  product={p}
                  layout="GRID"
                  brandColor={brandColor}
                  currency={currency}
                />
              ))}
            </div>
          ) : (
            <div className="relative">
              <Swiper
                modules={[Navigation, FreeMode]}
                spaceBetween={16}
                slidesPerView={2}
                freeMode={true}
                navigation={true}
                breakpoints={{
                  640: { slidesPerView: 3, spaceBetween: 16 },
                  768: { slidesPerView: 4, spaceBetween: 16 },
                }}
                className="pb-4 px-0.5!"
              >
                {relatedProducts.map((p) => (
                  <SwiperSlide key={p.id} className="h-auto! flex">
                    <div className="w-full">
                      <ProductCard
                        storeSlug={storeSlug}
                        product={p}
                        layout="GRID"
                        brandColor={brandColor}
                        currency={currency}
                      />
                    </div>
                  </SwiperSlide>
                ))}
              </Swiper>
            </div>
          )}
        </section>
      )}
    </main>
  );
}
