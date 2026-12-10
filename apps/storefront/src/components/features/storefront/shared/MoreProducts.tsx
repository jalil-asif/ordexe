"use client";

import { useInfiniteQuery } from "@tanstack/react-query";
import { Button } from "@ordexe/ui/components/button";
import { getPublicProducts } from "@ordexe/shared/storefront-api/public";
import { STOREFRONT_SECTION_LAYOUT } from "@ordexe/shared/types/storefront";
import { ProductCard, productPath } from "./ProductCard";
import { useStorefrontPath } from "./StorefrontBaseProvider";

interface MoreProductsProps {
  storeSlug: string;
  /** A category's id or slug, or "all". */
  categoryId: string;
  /** The words a search page is looking for. */
  search?: string;
  /** The first page is already on the page; are there more? */
  hasMore: boolean;
  brandColor: string;
  currency: string;
  disableCheckout?: boolean;
}

/**
 * "Load more" for a product grid. Put it inside the grid: the server renders
 * the first page, and this adds the next ones to the same grid, one click at a time.
 * The pages are kept in the query cache, so coming Back from a product shows them again.
 */
export function MoreProducts({
  storeSlug,
  categoryId,
  search,
  hasMore: hasMoreAtFirst,
  brandColor,
  currency,
  disableCheckout,
}: MoreProductsProps) {
  const sp = useStorefrontPath();
  const { data, hasNextPage, fetchNextPage, isFetchingNextPage, isFetchNextPageError } =
    useInfiniteQuery({
      queryKey: ["more-products", storeSlug, categoryId, search] as const,
      queryFn: ({ pageParam }) =>
        getPublicProducts(storeSlug, { categoryId, search, page: pageParam }),
      // Page 1 is already on the page; nothing is asked until the shopper clicks.
      initialPageParam: 2,
      getNextPageParam: (last) =>
        last.meta.currentPage < last.meta.totalPages ? last.meta.currentPage + 1 : undefined,
      enabled: false,
    });

  // The first page says it was all: what the cache kept from before is out of date.
  const loaded = hasMoreAtFirst ? data : undefined;
  const more = loaded?.pages.flatMap((page) => page.data) ?? [];
  // Before the first click the library knows no page: the first page's answer stands.
  const hasMore = loaded ? hasNextPage : hasMoreAtFirst;

  return (
    <>
      {more.map((product) => (
        <ProductCard
          key={product.id}
          storeSlug={storeSlug}
          product={product}
          href={sp(productPath(product))}
          layout={STOREFRONT_SECTION_LAYOUT.GRID}
          brandColor={brandColor}
          currency={currency}
          disableCheckout={disableCheckout}
        />
      ))}
      {hasMore && (
        <div className="col-span-full flex flex-col items-center gap-2 pt-4">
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
    </>
  );
}
