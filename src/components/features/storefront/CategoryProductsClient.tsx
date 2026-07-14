"use client";

import React from "react";
import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import { usePublicLanding, usePublicProducts } from "@/hooks/use-storefront";
import { ProductCard } from "@/components/features/storefront/ProductCard";
import { Skeleton } from "@/components/ui/skeleton";
import { getBrandColor } from "@/lib/utils";

interface CategoryProductsClientProps {
  storeSlug: string;
  categorySlug: string;
}

export function CategoryProductsClient({
  storeSlug,
  categorySlug,
}: CategoryProductsClientProps) {
  const { store, categories, brandColor, currency, isLoading: isLandingLoading } =
    usePublicLanding(storeSlug);

  const {
    data: productsResponse,
    isLoading: isProductsLoading,
    isError,
  } = usePublicProducts(storeSlug, {
    categoryId: categorySlug,
  });

  const products = productsResponse?.data || [];
  const isLoading = isLandingLoading || isProductsLoading;

  // Find the category info from landing categories if available
  const currentCategory = categories.find(
    (c) => c.slug === categorySlug || c.id === categorySlug
  );
  const categoryName = currentCategory?.name || categorySlug.replace(/-/g, " ");

  const safeBrandColor = getBrandColor(brandColor);

  if (isLoading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-6 w-full space-y-6">
        <Skeleton className="h-6 w-24 rounded-lg" />
        <Skeleton className="h-20 w-full rounded-2xl" />
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 sm:gap-4">
          <Skeleton className="h-64 rounded-2xl" />
          <Skeleton className="h-64 rounded-2xl" />
          <Skeleton className="h-64 rounded-2xl" />
          <Skeleton className="h-64 rounded-2xl" />
        </div>
      </div>
    );
  }

  if (isError || !store) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 w-full text-center space-y-3">
        <div className="h-16 w-16 rounded-full bg-subtle flex items-center justify-center text-2xl mx-auto">
          📁
        </div>
        <h2 className="text-lg font-bold text-foreground">Category Not Found</h2>
        <p className="text-xs text-muted-foreground max-w-sm mx-auto">
          We couldn&apos;t load the products for this category.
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
      className="max-w-4xl mx-auto px-4 py-6 w-full flex-1 space-y-6 pb-28"
      style={{
        backgroundColor:
          store.backgroundColor === "slate"
            ? "#0f172a"
            : store.backgroundColor === "zinc"
            ? "#18181b"
            : undefined,
      }}
    >
      {/* Back Button */}
      <div>
        <Link
          href={`/${storeSlug}`}
          className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-muted-foreground hover:text-foreground transition-colors group"
        >
          <ChevronLeft className="size-4 group-hover:-translate-x-0.5 transition-transform" />
          <span>Back to store</span>
        </Link>
      </div>

      {/* Category Header */}
      <div className="p-5 sm:p-6 rounded-2xl border border-border bg-card flex items-center justify-between gap-4 shadow-2xs">
        <div>
          <h1 className="text-lg sm:text-xl font-bold text-foreground capitalize">
            {categoryName}
          </h1>
          <p className="text-xs text-muted-foreground mt-0.5">
            Browsing items in this category
          </p>
        </div>
        <span
          className="text-xs font-mono font-semibold px-2.5 py-1 rounded-full bg-subtle text-foreground border border-border/80"
          style={{ borderColor: `${safeBrandColor}33` }}
        >
          {products.length} {products.length === 1 ? "item" : "items"}
        </span>
      </div>

      {/* Products Grid */}
      {products.length === 0 ? (
        <div className="py-16 text-center space-y-2 border border-border rounded-2xl border-dashed bg-card/50">
          <p className="font-medium text-foreground text-sm">
            No products found in {categoryName}
          </p>
          <p className="text-xs text-muted-foreground">
            Check back later for new arrivals in this section.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 sm:gap-4">
          {products.map((product) => (
            <ProductCard
              key={product.id}
              storeSlug={storeSlug}
              product={product}
              layout="GRID"
              brandColor={brandColor}
              currency={currency}
            />
          ))}
        </div>
      )}
    </main>
  );
}
