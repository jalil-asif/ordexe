"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { Skeleton } from "@/components/ui/skeleton";
import { StorefrontHeader } from "@/components/features/storefront/StorefrontHeader";
import { ProductCard } from "@/components/features/storefront/ProductCard";
import {
  useStoreCartTotalItems,
  useStoreCartTotalPrice,
} from "@/store/use-cart-store";
import { getPublicLandingData } from "@/services/storefront.service";

interface StorefrontClientProps {
  storeSlug: string;
}

export function StorefrontClient({ storeSlug }: StorefrontClientProps) {
  const router = useRouter();
  const [selectedCategoryId, setSelectedCategoryId] = useState<string>("");
  const totalItems = useStoreCartTotalItems(storeSlug);
  const totalPrice = useStoreCartTotalPrice(storeSlug);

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

  // Filter sections or products by selected category
  const activeSections = selectedCategoryId
    ? sections.filter((s) => s.categoryId === selectedCategoryId)
    : sections;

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
        categories={categories}
        selectedCategoryId={selectedCategoryId}
        onSelectCategory={setSelectedCategoryId}
        onOpenCart={() => router.push(`/${storeSlug}/cart`)}
      />

      {/* Hero Banner Section */}
      {store.bannerImage && (
        <div className="max-w-4xl mx-auto px-4 pt-4 w-full">
          <div className="aspect-[21/9] w-full rounded-2xl sm:rounded-3xl overflow-hidden shadow-md relative">
            <img
              src={store.bannerImage}
              alt={store.name}
              className="h-full w-full object-cover"
            />
          </div>
        </div>
      )}

      {/* Bio / Description Box */}
      {store.description && (
        <div className="max-w-4xl mx-auto px-4 pt-4 w-full">
          <div className="p-4 rounded-2xl bg-subtle/40 border text-xs sm:text-sm text-muted-foreground leading-relaxed">
            {store.description}
          </div>
        </div>
      )}

      {/* Main Content Layout Sections */}
      <main className="max-w-4xl mx-auto px-4 py-6 w-full flex-1 space-y-8 pb-28">
        {activeSections.length === 0 ? (
          <div className="py-16 text-center space-y-2 border rounded-2xl border-dashed">
            <p className="font-semibold text-muted-foreground">
              No items available right now
            </p>
            <p className="text-xs text-muted-foreground">
              Check back soon for new products.
            </p>
          </div>
        ) : (
          activeSections.map((section) => {
            const products = section.products || [];
            if (products.length === 0) return null;

            const isGrid = section.layout === "GRID";

            return (
              <section key={section.id} className="space-y-4">
                <div className="flex items-center justify-between border-b pb-2">
                  <h3 className="font-bold text-base sm:text-lg text-foreground flex items-center gap-2">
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

      {/* Footer */}
      <footer className="border-t py-8 mt-auto bg-subtle/20 text-center text-xs text-muted-foreground space-y-2">
        <p className="font-semibold text-foreground">{store.name}</p>
        <p className="opacity-80">
          Powered by Ordexe Storefront • Mobile First Commerce
        </p>
      </footer>

      {/* Floating View Bag Bottom Bar for Mobile App Feel */}
      {totalItems > 0 && (
        <div className="fixed bottom-4 left-4 right-4 z-40 max-w-md mx-auto animate-in slide-in-from-bottom-5 duration-300">
          <Link
            href={`/${storeSlug}/cart`}
            className="w-full h-14 rounded-full shadow-2xl px-5 flex items-center justify-between font-bold text-white transition-transform hover:scale-[1.01] active:scale-[0.99] border border-white/20"
            style={{ backgroundColor: brandColor }}
          >
            <div className="flex items-center gap-2.5">
              <span className="h-7 min-w-7 px-2.5 rounded-full bg-black/25 flex items-center justify-center text-xs font-mono font-bold">
                {totalItems}
              </span>
              <span className="text-sm">View Bag</span>
            </div>
            <div className="flex items-center gap-1.5 text-sm">
              <span>
                {totalPrice.toLocaleString()} {currency}
              </span>
              <span>→</span>
            </div>
          </Link>
        </div>
      )}
    </div>
  );
}
