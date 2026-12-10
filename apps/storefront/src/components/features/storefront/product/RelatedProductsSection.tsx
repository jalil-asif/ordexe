"use client";

import { useMemo } from "react";
import { usePublicProducts } from "@ordexe/shared/storefront-api/hooks";
import { ProductCard, productPath } from "../shared/ProductCard";
import { useStorefrontPath } from "@/components/features/storefront/shared/StorefrontBaseProvider";
import { Swiper, SwiperSlide } from "swiper/react";
import { Navigation, FreeMode } from "swiper/modules";
import "swiper/css";
import "swiper/css/navigation";
import { STOREFRONT_SECTION_LAYOUT } from "@ordexe/shared/types/storefront";
import "swiper/css/free-mode";

interface RelatedProductsSectionProps {
  storeSlug: string;
  /** The product's first category's publicId. */
  categoryId: string | undefined;
  excludeProductId: number;
  brandColor: string;
  currency: string;
  disableCheckout?: boolean;
}

export function RelatedProductsSection({
  storeSlug,
  categoryId,
  excludeProductId,
  brandColor,
  currency,
  disableCheckout,
}: RelatedProductsSectionProps) {
  const sp = useStorefrontPath();
  const { data: relatedProductsResponse } = usePublicProducts(storeSlug, {
    categoryId,
  });

  const relatedProducts = useMemo(() => {
    const list = relatedProductsResponse?.data || [];
    return list.filter((p) => p.id !== excludeProductId);
  }, [relatedProductsResponse, excludeProductId]);

  if (relatedProducts.length === 0) return null;

  return (
    <section className="space-y-4 pt-10 border-t border-border/80">
      <div className="flex items-center justify-between">
        <h2 className="text-lg sm:text-xl font-bold text-foreground">
          You may also like
        </h2>
        <span className="text-xs font-semibold px-2 py-1 rounded-full bg-subtle text-muted-foreground border border-border">
          {relatedProducts.length}{" "}
          {relatedProducts.length === 1 ? "item" : "items"}
        </span>
      </div>

      {relatedProducts.length <= 4 ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4 sm:gap-5">
          {relatedProducts.map((p) => (
            <ProductCard
              key={p.id}
              storeSlug={storeSlug}
              product={p}
              href={sp(productPath(p))}
              layout={STOREFRONT_SECTION_LAYOUT.GRID}
              brandColor={brandColor}
              currency={currency}
              disableCheckout={disableCheckout}
            />
          ))}
        </div>
      ) : (
        <div className="relative">
          <Swiper
            modules={[Navigation, FreeMode]}
            spaceBetween={16}
            slidesPerView={2}
            freeMode={true}
            navigation={true}
            breakpoints={{
              640: { slidesPerView: 3, spaceBetween: 16 },
              768: { slidesPerView: 4, spaceBetween: 16 },
            }}
            className="pb-4 px-0.5!"
          >
            {relatedProducts.map((p) => (
              <SwiperSlide key={p.id} className="h-auto! flex">
                <div className="w-full">
                  <ProductCard
                    storeSlug={storeSlug}
                    product={p}
                    href={sp(productPath(p))}
                    layout={STOREFRONT_SECTION_LAYOUT.GRID}
                    brandColor={brandColor}
                    currency={currency}
                    disableCheckout={disableCheckout}
                  />
                </div>
              </SwiperSlide>
            ))}
          </Swiper>
        </div>
      )}
    </section>
  );
}
