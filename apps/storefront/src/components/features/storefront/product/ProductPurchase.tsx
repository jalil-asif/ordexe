"use client";

import { useState, type ReactNode } from "react";
import { CheckIcon } from "lucide-react";
import { cn } from "@ordexe/ui/lib/utils";
import { Button } from "@ordexe/ui/components/button";
import { MAX_CART_QUANTITY, useCartStore } from "@/store/use-cart-store";
import { formatMoney } from "@ordexe/shared/lib/format";
import { SUCCESS_COLOR } from "@ordexe/shared/lib/constants";
import type {
  StorefrontProduct,
  StorefrontProductVariant,
} from "@ordexe/shared/types/storefront";
import { ProductImageGallery } from "./ProductImageGallery";
import { ProductVariantSelector } from "./ProductVariantSelector";
import { QuantityStepper } from "./QuantityStepper";

interface ProductPurchaseProps {
  storeSlug: string;
  /** Only what choosing and buying needs: the rest is shown by the server. */
  product: Pick<
    StorefrontProduct,
    | "publicId"
    | "name"
    | "price"
    | "originalPrice"
    | "images"
    | "variants"
    | "isSoldOut"
    | "stockLeft"
  >;
  brandColor: string;
  currency: string;
  /** The store is closed for orders: no add button. */
  disableCheckout?: boolean;
  /** The title, price and description, rendered by the server: beside the gallery. */
  details: ReactNode;
  /** The product's links, when it has any: under the gallery on wide screens. */
  links?: ReactNode;
}

/**
 * The part of the product page that reacts to the shopper: the pictures, the
 * option, the quantity and the add button change one another. The rest of the
 * page is handed in as `details` and `links` and stays on the server.
 */
export function ProductPurchase({
  storeSlug,
  product,
  brandColor,
  currency,
  disableCheckout,
  details,
  links,
}: ProductPurchaseProps) {
  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [selectedVariantId, setSelectedVariantId] = useState<number | null>(
    null,
  );
  const [quantity, setQuantity] = useState<number>(1);
  const [addedEffect, setAddedEffect] = useState(false);

  const addItem = useCartStore((state) => state.addItem);

  // The product's images, then its variants' (each once).
  const own = (product.images ?? []).map((img) =>
    typeof img === "string" ? img : img.url,
  );
  const ofVariants = (product.variants ?? []).flatMap((v) =>
    v.image ? [v.image] : [],
  );
  const imagesList = [...new Set([...own, ...ofVariants])];
  const activeImageUrl = imagesList[activeImageIdx] || null;

  const variants = product.variants ?? [];
  const firstInStock = variants.find((v) => !v.isSoldOut) ?? variants[0];
  const activeVariant: StorefrontProductVariant | undefined =
    variants.find((v) => v.id === selectedVariantId) ?? firstInStock;

  const isSoldOut = Boolean(product.isSoldOut || activeVariant?.isSoldOut);
  // Units left of the chosen option, when few: the most the shopper may pick.
  const stockLeft =
    (activeVariant ? activeVariant.stockLeft : product.stockLeft) ?? undefined;
  const maxQuantity = Math.min(MAX_CART_QUANTITY, stockLeft ?? MAX_CART_QUANTITY);

  // Choosing a variant shows its image, when it has one.
  const selectVariant = (variantId: number) => {
    setSelectedVariantId(variantId);
    const variant = variants.find((v) => v.id === variantId);
    setQuantity((q) => Math.min(q, variant?.stockLeft ?? MAX_CART_QUANTITY));
    const image = variant?.image;
    const index = image ? imagesList.indexOf(image) : -1;
    if (index >= 0) setActiveImageIdx(index);
  };

  const rawPrice =
    activeVariant?.price ?? product.price ?? product.originalPrice ?? 0;
  const priceNum =
    typeof rawPrice === "number" ? rawPrice : Number(rawPrice) || 0;

  const rawOriginalPrice = product.originalPrice ?? 0;
  const originalPriceNum =
    typeof rawOriginalPrice === "number"
      ? rawOriginalPrice
      : Number(rawOriginalPrice) || 0;

  const totalPrice = priceNum * quantity;

  const handleAddToCart = () => {
    if (isSoldOut) return;
    addItem(
      {
        productId: product.publicId,
        variantId: activeVariant?.publicId,
        name: product.name,
        variantName: activeVariant?.name,
        price: priceNum,
        image: activeVariant?.image || activeImageUrl || undefined,
        storeSlug,
        maxQuantity: stockLeft,
      },
      quantity,
    );

    setAddedEffect(true);
    setTimeout(() => setAddedEffect(false), 800);
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-8 sm:gap-10 items-start">
      <ProductImageGallery
        productName={product.name}
        images={imagesList}
        activeIndex={activeImageIdx}
        onSelect={setActiveImageIdx}
        brandColor={brandColor}
      />

      {/* Right Column: Product Information & Actions. Beside the gallery
          and the links on wide screens; links come after it on phones. */}
      <div className={cn("space-y-5", links && "md:row-span-2")}>
        {details}

        <div className="divide-y divide-border border-y border-border">
          {variants.length > 0 && (
            <div className="py-3">
              <ProductVariantSelector
                variants={variants}
                activeVariantId={activeVariant?.id}
                onSelect={selectVariant}
                fallbackPrice={priceNum}
                originalPrice={originalPriceNum}
                brandColor={brandColor}
                currency={currency}
              />
            </div>
          )}
          <div className="py-4">
            <QuantityStepper
              quantity={quantity}
              onChange={setQuantity}
              max={maxQuantity}
              // Variants tell theirs in their own rows.
              stockLeft={product.stockLeft}
            />
          </div>
        </div>

        {/* Add to Cart Button: pinned to the bottom on phones. */}
        {!disableCheckout && (
          <div className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-background/95 p-4 backdrop-blur-md md:static md:z-auto md:border-0 md:bg-transparent md:p-0 md:backdrop-blur-none">
            <Button
              type="button"
              onClick={handleAddToCart}
              disabled={isSoldOut}
              size="lg"
              className="w-full"
              style={
                isSoldOut
                  ? undefined
                  : {
                      backgroundColor: addedEffect ? SUCCESS_COLOR : brandColor,
                      color: "#fff",
                    }
              }
              variant={isSoldOut ? "secondary" : "default"}
            >
              {isSoldOut ? (
                <span>Sold out</span>
              ) : addedEffect ? (
                <>
                  <CheckIcon className="size-5 animate-in zoom-in" />
                  <span>Added to bag</span>
                </>
              ) : (
                <>
                  <span>Add</span>
                  <span className="font-mono">
                    {formatMoney(totalPrice, currency)}
                  </span>
                </>
              )}
            </Button>
          </div>
        )}
      </div>

      {links}
    </div>
  );
}
