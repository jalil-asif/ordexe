import { getPublicProducts } from "@ordexe/shared/storefront-api/public";
import { storefrontPath, type StorefrontBase } from "@ordexe/shared/lib/storefront-path";
import {
  STOREFRONT_SECTION_LAYOUT,
  type StorefrontProduct,
} from "@ordexe/shared/types/storefront";
import { ProductCard, productPath } from "../shared/ProductCard";
import { RelatedCarousel } from "./RelatedCarousel";

interface RelatedProductsProps {
  storeSlug: string;
  /** The product being shown: left out of its own list. */
  product: Pick<StorefrontProduct, "id" | "categories">;
  base: StorefrontBase;
  brandColor: string;
  currency: string;
  disableCheckout?: boolean;
}

/**
 * "You may also like": the products of this product's first category (every
 * product when it has none). Fetched here so the page does not wait for it,
 * and a failed fetch leaves the section out instead of failing the page.
 */
export async function RelatedProducts({
  storeSlug,
  product,
  base,
  brandColor,
  currency,
  disableCheckout,
}: RelatedProductsProps) {
  const response = await getPublicProducts(storeSlug, {
    categoryId: product.categories?.[0]?.publicId,
  }).catch(() => null);

  const related = (response?.data ?? []).filter((p) => p.id !== product.id);
  if (related.length === 0) return null;

  const cards = related.map((p) => (
    <ProductCard
      key={p.id}
      storeSlug={storeSlug}
      product={p}
      href={storefrontPath(base, productPath(p))}
      layout={STOREFRONT_SECTION_LAYOUT.GRID}
      brandColor={brandColor}
      currency={currency}
      disableCheckout={disableCheckout}
    />
  ));

  return (
    <section className="space-y-4 pt-10 border-t border-border/80">
      <div className="flex items-center justify-between">
        <h2 className="text-lg sm:text-xl font-bold text-foreground">
          You may also like
        </h2>
        <span className="text-xs font-semibold px-2 py-1 rounded-full bg-subtle text-muted-foreground border border-border">
          {related.length} {related.length === 1 ? "item" : "items"}
        </span>
      </div>

      {related.length <= 4 ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4 sm:gap-5">
          {cards}
        </div>
      ) : (
        <RelatedCarousel>{cards}</RelatedCarousel>
      )}
    </section>
  );
}
