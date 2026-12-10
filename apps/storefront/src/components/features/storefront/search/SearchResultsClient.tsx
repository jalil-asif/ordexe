"use client";

import Link from "next/link";
import { usePublicLanding, usePublicProductPages } from "@ordexe/shared/storefront-api/hooks";
import { Button } from "@ordexe/ui/components/button";
import { Skeleton } from "@ordexe/ui/components/skeleton";
import { STOREFRONT_SECTION_LAYOUT } from "@ordexe/shared/types/storefront";
import { ProductCard, productPath } from "../shared/ProductCard";
import { useStorefrontPath } from "@/components/features/storefront/shared/StorefrontBaseProvider";

interface SearchResultsClientProps {
  storeSlug: string;
  query: string;
}

/** Products whose name matches the query, with "Load more". */
export function SearchResultsClient({ storeSlug, query }: SearchResultsClientProps) {
  const sp = useStorefrontPath();
  const { store, brandColor, currency } = usePublicLanding(storeSlug);
  const {
    data,
    isLoading,
    isError,
    hasNextPage,
    fetchNextPage,
    isFetchingNextPage,
    isFetchNextPageError,
  } = usePublicProductPages(storeSlug, "all", { search: query });

  const products = data?.pages.flatMap((page) => page.data) ?? [];
  const total = data?.pages[0]?.meta.totalItems ?? 0;
  const hasQuery = query.trim().length > 0;

  return (
    <main
      className="max-w-4xl mx-auto px-4 py-6 w-full flex-1 space-y-6 pb-28"
    >
      <div className="border-b border-border pb-5">
        <h1 className="text-lg sm:text-xl font-bold text-foreground">
          {hasQuery ? <>Results for “{query}”</> : "Search"}
        </h1>
        {hasQuery && !isLoading && !isError && (
          <p className="text-sm text-muted-foreground mt-1">
            {total} {total === 1 ? "product" : "products"}
          </p>
        )}
      </div>

      {!hasQuery ? (
        <p className="text-sm text-muted-foreground">
          Use the search button at the top to find a product by name.
        </p>
      ) : isLoading ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 sm:gap-4">
          {[0, 1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-64 rounded-2xl" />
          ))}
        </div>
      ) : isError ? (
        <p className="text-sm text-destructive">
          Couldn&apos;t search right now. Please try again.
        </p>
      ) : products.length === 0 ? (
        <div className="py-16 text-center space-y-3 border border-border rounded-2xl border-dashed bg-card/50">
          <p className="font-medium text-foreground text-sm">
            No products match “{query}”
          </p>
          <p className="text-xs text-muted-foreground">
            Try a shorter or different word.
          </p>
          <Button asChild variant="outline" size="sm">
            <Link href={sp()}>Back to the store</Link>
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 sm:gap-4">
          {products.map((product) => (
            <ProductCard
              key={product.id}
              storeSlug={storeSlug}
              product={product}
              href={sp(productPath(product))}
              layout={STOREFRONT_SECTION_LAYOUT.GRID}
              brandColor={brandColor}
              currency={currency}
              disableCheckout={store?.meta?.disableCheckout}
            />
          ))}
        </div>
      )}

      {hasNextPage && (
        <div className="flex flex-col items-center gap-2 pt-2">
          <Button
            type="button"
            variant="outline"
            onClick={() => fetchNextPage()}
            disabled={isFetchingNextPage}
          >
            {isFetchingNextPage ? "Loading..." : "Load more"}
          </Button>
          {isFetchNextPageError && (
            <p className="text-xs text-destructive">
              Couldn&apos;t load more products. Please try again.
            </p>
          )}
        </div>
      )}
    </main>
  );
}
