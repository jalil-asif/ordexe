"use client";

import { useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { Skeleton } from "@/components/ui/skeleton";
import { StorefrontHeader } from "@/components/features/storefront/StorefrontHeader";
import { ProductCard } from "@/components/features/storefront/ProductCard";
import { getPublicLandingData } from "@/services/storefront.service";
import Image from "next/image";
import ProductCategories from "./ProductCategories";

interface StorefrontClientProps {
  storeSlug: string;
}

export function StorefrontClient({ storeSlug }: StorefrontClientProps) {
  const router = useRouter();

  const { data, isLoading, isError } = useQuery({
    queryKey: ["public-landing", storeSlug],
    queryFn: () => getPublicLandingData(storeSlug),
    staleTime: 60 * 1000, // 1 minute caching for instant storefront loading
  });

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background space-y-6">
        <Skeleton className="h-20 w-full" />
        <div className="max-w-4xl mx-auto px-4 space-y-8">
          <Skeleton className="h-40 w-full rounded-2xl" />
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            <Skeleton className="h-60 rounded-2xl" />
            <Skeleton className="h-60 rounded-2xl" />
            <Skeleton className="h-60 rounded-2xl" />
          </div>
        </div>
      </div>
    );
  }

  if (isError || !data || !data.store) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-6 text-center space-y-3">
        <div className="h-16 w-16 rounded-full bg-subtle flex items-center justify-center text-2xl">
          🏪
        </div>
        <h2 className="text-xl font-bold">Store Not Found</h2>
        <p className="text-sm text-muted-foreground max-w-sm">
          The storefront URL (`/{storeSlug}`) may be inactive or incorrect.
          Please contact the store owner.
        </p>
      </div>
    );
  }

  const { store, menus = [], sections = [], categories = [] } = data;
  const brandColor =
    store.brandColor &&
    (store.brandColor.startsWith("#") ||
      store.brandColor.startsWith("rgb") ||
      store.brandColor.startsWith("hsl"))
      ? store.brandColor
      : "#10B981";
  const currency = store.currency || "BDT";

  return (
    <div
      className="min-h-screen bg-background text-foreground flex flex-col selection:bg-primary/20"
      style={{
        backgroundColor:
          store.backgroundColor === "slate"
            ? "#0f172a"
            : store.backgroundColor === "zinc"
              ? "#18181b"
              : undefined,
      }}
    >
      {/* Sticky Navigation Header */}
      <StorefrontHeader
        storeSlug={storeSlug}
        store={store}
        menus={menus}
        onOpenCart={() => router.push(`/${storeSlug}/cart`)}
      />

      {/* Hero Banner Section */}
      {store.bannerImage && (
        <div className="max-w-4xl mx-auto px-4 pt-4 w-full">
          <div className="aspect-auto rounded-xl sm:rounded-3xl overflow-hidden  relative">
            <Image
              src={store.bannerImage}
              alt={store.name}
              width={1000}
              height={1000}
              className="w-full h-full object-cover"
            />
          </div>
        </div>
      )}
      {store.showCategories && categories.length > 0 && (
        <ProductCategories categories={categories} storeSlug={storeSlug} />
      )}

      {/* Main Content Layout Sections */}
      <main className="max-w-4xl mx-auto px-4 py-6 w-full flex-1 space-y-8 pb-28">
        {sections.length === 0 ? (
          <div className="py-16 text-center space-y-2 border border-border rounded-2xl border-dashed">
            <p className="font-medium text-foreground">
              No items available right now
            </p>
            <p className="text-xs text-muted-foreground">
              Check back soon for new products.
            </p>
          </div>
        ) : (
          sections.map((section) => {
            const products = section.products || [];
            if (products.length === 0) return null;

            const isGrid = section.layout === "GRID";

            return (
              <section key={section.id} className="space-y-4">
                <div className="flex items-center justify-between border-b border-border pb-2">
                  <h3 className="font-semibold text-base sm:text-lg text-foreground flex items-center gap-2">
                    <span>{section.category?.name || "Products"}</span>
                  </h3>
                  <span className="text-xs text-muted-foreground font-medium">
                    {products.length} {products.length === 1 ? "item" : "items"}
                  </span>
                </div>

                <div
                  className={
                    isGrid
                      ? "grid grid-cols-2 sm:grid-cols-3 gap-3 sm:gap-4"
                      : "space-y-2.5"
                  }
                >
                  {products.map((product) => (
                    <ProductCard
                      key={product.id}
                      storeSlug={storeSlug}
                      product={product}
                      layout={section.layout}
                      brandColor={brandColor}
                      currency={currency}
                    />
                  ))}
                </div>
              </section>
            );
          })
        )}
      </main>

      <footer className="border-t py-8 mt-auto bg-subtle/20 text-center text-xs text-muted-foreground space-y-2">
        <p className="font-semibold text-foreground">{store.name}</p>
        <p className="opacity-80">
          Powered by Ordexe Storefront • Mobile First Commerce
        </p>
      </footer>
    </div>
  );
}
