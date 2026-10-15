"use client";

import { usePublicLanding, usePublicProducts } from "@/hooks/use-storefront";
import { Skeleton } from "@/components/ui/skeleton";
import { getBrandColor } from "@/lib/utils";
import {
  STOREFRONT_SECTION_LAYOUT,
  type PublicLandingData,
  type StorefrontProduct,
} from "@/types/storefront";
import { ProductCard } from "../shared/ProductCard";
import { getStoreBackgroundStyle } from "../shared/store-background";
import { StorefrontEmptyState } from "../shared/StorefrontEmptyState";
import { useStorefrontPath } from "@/components/features/storefront/shared/StorefrontBaseProvider";

interface CategoryProductsClientProps {
  storeSlug: string;
  categorySlug: string;
  initialLanding?: PublicLandingData | null;
  initialProducts?: {
    data: StorefrontProduct[];
    total: number;
    page: number;
    limit: number;
  } | null;
}

export function CategoryProductsClient({
  storeSlug,
  categorySlug,
  initialLanding,
  initialProducts,
}: CategoryProductsClientProps) {
  const sp = useStorefrontPath();
  const {
    store,
    categories,
    brandColor,
    currency,
    isLoading: isLandingLoading,
  } = usePublicLanding(storeSlug, { initialData: initialLanding });

  const {
    data: productsResponse,
    isLoading: isProductsLoading,
    isError,
  } = usePublicProducts(
    storeSlug,
    { categoryId: categorySlug },
    { initialData: initialProducts },
  );

  const products = productsResponse?.data || [];
  const isLoading = isLandingLoading || isProductsLoading;

  // Find the category info from landing categories if available
  const currentCategory = categories.find(
    (c) => c.slug === categorySlug || c.id === categorySlug,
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
      <StorefrontEmptyState
        icon="📁"
        title="Category Not Found"
        description="We couldn't load the products for this category."
        backHref={sp()}
      />
    );
  }

  return (
    <main
      className="max-w-4xl mx-auto px-4 py-6 w-full flex-1 space-y-6 pb-28"
      style={getStoreBackgroundStyle(store)}
    >
      {/* Category Header */}
      <div className="mb-5 border-b border-border pb-5 flex items-center justify-between ">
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
              layout={STOREFRONT_SECTION_LAYOUT.GRID}
              brandColor={brandColor}
              currency={currency}
            />
          ))}
        </div>
      )}
    </main>
  );
}
