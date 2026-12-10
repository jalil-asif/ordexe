import { Suspense } from "react";
import { ChevronUp, Info } from "lucide-react";
import { RichTextContent } from "@ordexe/ui/components/rich-text-content";
import { richTextToPlainText } from "@ordexe/shared/lib/rich-text";
import { formatMoney, getBrandColor, perUnit } from "@ordexe/shared/lib/format";
import type { StorefrontBase } from "@ordexe/shared/lib/storefront-path";
import type {
  PublicLandingData,
  StorefrontProduct,
} from "@ordexe/shared/types/storefront";
import { ProductDescription } from "./ProductDescription";
import { ProductLinks } from "./ProductLinks";
import { ProductPurchase } from "./ProductPurchase";
import { ProductShareButton } from "./ProductShareButton";
import { RelatedProducts } from "./RelatedProducts";

interface ProductDetailsProps {
  storeSlug: string;
  product: StorefrontProduct;
  landing: PublicLandingData;
  base: StorefrontBase;
}

/**
 * A product's page. Rendered on the server: the title, price, description and
 * links are plain HTML. Only ProductPurchase (pictures, option, quantity, add
 * button), the share button and the description's toggle run in the browser.
 */
export function ProductDetails({
  storeSlug,
  product,
  landing,
  base,
}: ProductDetailsProps) {
  const { store } = landing;
  const brandColor = getBrandColor(store.brandColor);
  const currency = store.currency || "BDT";
  const disableCheckout = store.meta?.disableCheckout;

  const variants = product.variants ?? [];
  const links = product.links ?? [];

  const priceNum = Number(product.price ?? product.originalPrice ?? 0) || 0;
  const originalPriceNum = Number(product.originalPrice ?? 0) || 0;

  // The page shows the range its options span; the add button, the chosen one's.
  const variantPrices = variants.map((v) => Number(v.price) || 0);
  const lowPrice = variantPrices.length ? Math.min(...variantPrices) : priceNum;
  const highPrice = variantPrices.length ? Math.max(...variantPrices) : priceNum;

  const details = (
    <div className="space-y-2">
      <div className="flex items-start justify-between gap-4">
        <h1 className="text-lg sm:text-xl font-medium text-foreground">
          {product.name}
        </h1>
        <ProductShareButton
          title={product.name}
          text={
            richTextToPlainText(product.description, 200) ||
            "Check out this product!"
          }
        />
      </div>

      <div className="flex flex-col gap-3">
        {/* Phones read the description first, then the price. */}
        <div className="order-last md:order-first flex items-baseline gap-2 font-mono">
          <span className="text-lg font-bold" style={{ color: brandColor }}>
            {formatMoney(lowPrice, currency)}
            {highPrice > lowPrice && ` - ${formatMoney(highPrice, currency)}`}
          </span>
          {product.unit && (
            <span className="text-xs font-medium text-muted-foreground">
              {perUnit(product.unitValue, product.unit)}
            </span>
          )}
          {variants.length === 0 && priceNum < originalPriceNum && (
            <span className="text-sm line-through text-muted-foreground">
              {formatMoney(originalPriceNum, currency)}
            </span>
          )}
        </div>
        {product.description && (
          <ProductDescription>
            <RichTextContent
              value={product.description}
              className="text-muted-foreground prose-p:my-1 [&>:first-child]:mt-0"
            />
          </ProductDescription>
        )}
      </div>
    </div>
  );

  return (
    <main className="max-w-4xl mx-auto px-4 py-6 w-full flex-1 space-y-12 pb-28">
      <ProductPurchase
        storeSlug={storeSlug}
        product={{
          publicId: product.publicId,
          name: product.name,
          price: product.price,
          originalPrice: product.originalPrice,
          images: product.images,
          variants: product.variants,
          isSoldOut: product.isSoldOut,
          stockLeft: product.stockLeft,
        }}
        brandColor={brandColor}
        currency={currency}
        disableCheckout={disableCheckout}
        details={details}
        links={
          links.length > 0 ? (
            // Under the photos on wide screens; on phones, under a heading
            // that folds them away.
            <details open className="group">
              <summary className="mb-3 flex cursor-pointer list-none items-center justify-between text-sm text-muted-foreground md:hidden [&::-webkit-details-marker]:hidden">
                <span className="flex items-center gap-2">
                  <Info className="size-4" />
                  More info
                </span>
                <ChevronUp className="size-4 rotate-180 transition-transform group-open:rotate-0" />
              </summary>
              <ProductLinks links={links} />
            </details>
          ) : null
        }
      />

      {/* Below the fold: it streams in after the rest of the page. */}
      <Suspense fallback={null}>
        <RelatedProducts
          storeSlug={storeSlug}
          product={product}
          base={base}
          brandColor={brandColor}
          currency={currency}
          disableCheckout={disableCheckout}
        />
      </Suspense>
    </main>
  );
}
