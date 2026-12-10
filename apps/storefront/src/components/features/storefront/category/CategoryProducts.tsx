import { getBrandColor } from "@ordexe/shared/lib/format";
import type { StorefrontBase } from "@ordexe/shared/lib/storefront-path";
import type { Paginated } from "@ordexe/shared/types/pagination";
import type { ProductCategory } from "@ordexe/shared/types/product";
import type { PublicLandingData, StorefrontProduct } from "@ordexe/shared/types/storefront";
import { ProductGrid } from "../shared/ProductGrid";

interface CategoryProductsProps {
  storeSlug: string;
  /** A category's slug or public id, or "all". */
  categorySlug: string;
  /** The category itself; none for "all". */
  category?: ProductCategory;
  landing: PublicLandingData;
  /** The first page of its products. */
  products: Paginated<StorefrontProduct>;
  base: StorefrontBase;
}

/**
 * A category's page, rendered on the server. Only "Load more" and the bag
 * parts of each product card reach the browser.
 */
export function CategoryProducts({
  storeSlug,
  categorySlug,
  category,
  landing,
  products,
  base,
}: CategoryProductsProps) {
  const { store } = landing;
  const brandColor = getBrandColor(store.brandColor);

  const categoryName = category?.name || categorySlug.replace(/-/g, " ");
  const total = products.meta.totalItems ?? products.data.length;

  return (
    <main className="max-w-4xl mx-auto px-4 py-6 w-full flex-1 space-y-6 pb-28">
      {/* Category Header */}
      <div className="mb-5 border-b border-border pb-5 flex items-center justify-between ">
        <div>
          <h1 className="text-lg sm:text-xl font-bold text-foreground capitalize">
            {categoryName}
          </h1>
          {category?.description && (
            <p className="text-sm text-muted-foreground mt-1">
              {category.description}
            </p>
          )}
        </div>
        <span
          className="text-xs font-mono font-semibold px-2.5 py-1 rounded-full bg-subtle text-foreground border border-border/80"
          style={{ borderColor: `${brandColor}33` }}
        >
          {total} {total === 1 ? "item" : "items"}
        </span>
      </div>

      {/* Products Grid */}
      {products.data.length === 0 ? (
        <div className="py-16 text-center space-y-2 border border-border rounded-2xl border-dashed bg-card/50">
          <p className="font-medium text-foreground text-sm">
            No products found in {categoryName}
          </p>
          <p className="text-xs text-muted-foreground">
            Check back later for new arrivals in this section.
          </p>
        </div>
      ) : (
        <ProductGrid
          storeSlug={storeSlug}
          store={store}
          products={products}
          categoryId={categorySlug}
          base={base}
        />
      )}
    </main>
  );
}
