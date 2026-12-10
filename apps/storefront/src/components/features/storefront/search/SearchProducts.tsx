"use client";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@ordexe/ui/components/button";
import { Skeleton } from "@ordexe/ui/components/skeleton";
import { getPublicProducts } from "@ordexe/shared/storefront-api/public";
import { storefrontPath } from "@ordexe/shared/lib/storefront-path";
import type { PublicLandingData } from "@ordexe/shared/types/storefront";
import { ProductGrid } from "../shared/ProductGrid";
import { useStorefrontBase } from "../shared/StorefrontBaseProvider";

interface SearchProductsProps {
  storeSlug: string;
  store: PublicLandingData["store"];
  /** The words to look for, trimmed and not empty. */
  search: string;
}

/**
 * The products a search finds. They are fetched here, in the browser, never on the
 * server: the API limits a browser per IP but never the web app's own server, so a
 * server-side search would let anyone run searches as fast as the page can load.
 * Page 2 on is the grid's "Load more".
 */
export function SearchProducts({ storeSlug, store, search }: SearchProductsProps) {
  const base = useStorefrontBase();
  const { data, isPending, refetch } = useQuery({
    queryKey: ["search-products", storeSlug, search],
    queryFn: () => getPublicProducts(storeSlug, { categoryId: "all", search }),
  });

  if (isPending) {
    return (
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 sm:gap-4">
        {[0, 1, 2, 3].map((i) => (
          <Skeleton key={i} className="h-64 rounded-2xl" />
        ))}
      </div>
    );
  }

  // Done and nothing to show: the search failed. The app's query client never asks
  // a failed query again by itself, so the shopper does.
  if (!data) {
    return (
      <div className="space-y-3">
        <p className="text-sm text-destructive">
          Couldn&apos;t search right now. Please try again.
        </p>
        <Button type="button" variant="outline" size="sm" onClick={() => refetch()}>
          Try again
        </Button>
      </div>
    );
  }

  if (data.data.length === 0) {
    return (
      <div className="py-16 text-center space-y-3 border border-border rounded-2xl border-dashed bg-card/50">
        <p className="font-medium text-foreground text-sm">
          No products match “{search}”
        </p>
        <p className="text-xs text-muted-foreground">
          Try a shorter or different word.
        </p>
        <Button asChild variant="outline" size="sm">
          <Link href={storefrontPath(base)}>Back to the store</Link>
        </Button>
      </div>
    );
  }

  const total = data.meta.totalItems;
  return (
    <>
      <p className="text-sm text-muted-foreground">
        {total} {total === 1 ? "product" : "products"}
      </p>
      <ProductGrid
        storeSlug={storeSlug}
        store={store}
        products={data}
        categoryId="all"
        search={search}
        base={base}
      />
    </>
  );
}
