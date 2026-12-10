import { getBrandColor } from "@ordexe/shared/lib/format";
import { storefrontPath, type StorefrontBase } from "@ordexe/shared/lib/storefront-path";
import type { Paginated } from "@ordexe/shared/types/pagination";
import {
  STOREFRONT_SECTION_LAYOUT,
  type PublicLandingData,
  type StorefrontProduct,
} from "@ordexe/shared/types/storefront";
import { MoreProducts } from "./MoreProducts";
import { ProductCard, productPath } from "./ProductCard";

interface ProductGridProps {
  storeSlug: string;
  store: PublicLandingData["store"];
  /** The first page, rendered here; "Load more" brings the rest. */
  products: Paginated<StorefrontProduct>;
  /** A category's id or slug, or "all". */
  categoryId: string;
  /** The words a search page is looking for. */
  search?: string;
  base: StorefrontBase;
}

/** A page of products with "Load more", for the category and search pages. Rendered on the server. */
export function ProductGrid({ storeSlug, store, products, categoryId, search, base }: ProductGridProps) {
  const brandColor = getBrandColor(store.brandColor);
  const currency = store.currency || "BDT";
  const disableCheckout = store.meta?.disableCheckout;

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 sm:gap-4">
      {products.data.map((product) => (
        <ProductCard
          key={product.id}
          storeSlug={storeSlug}
          product={product}
          href={storefrontPath(base, productPath(product))}
          layout={STOREFRONT_SECTION_LAYOUT.GRID}
          brandColor={brandColor}
          currency={currency}
          disableCheckout={disableCheckout}
        />
      ))}
      <MoreProducts
        storeSlug={storeSlug}
        categoryId={categoryId}
        search={search}
        hasMore={products.meta.currentPage < products.meta.totalPages}
        brandColor={brandColor}
        currency={currency}
        disableCheckout={disableCheckout}
      />
    </div>
  );
}
