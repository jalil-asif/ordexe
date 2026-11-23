"use client";

import Image from "next/image";
import Link from "next/link";
import { usePublicLanding } from "@ordexe/shared/storefront-api/hooks";
import { Skeleton } from "@ordexe/ui/components/skeleton";
import {
  STOREFRONT_SECTION_LAYOUT,
  STOREFRONT_SECTION_TYPE,
  type PublicLandingData,
} from "@ordexe/shared/types/storefront";
import { ProductCard } from "../shared/ProductCard";
import { notFound } from "next/navigation";
import { SectionCountdown } from "../shared/SectionCountdown";
import ProductCategories from "./ProductCategories";
import { Card, CardContent } from "@ordexe/ui/components/card";
import { Button } from "@ordexe/ui/components/button";
import { safeHref, safeMediaUrl } from "@ordexe/shared/lib/safe-url";
import { useStorefrontPath } from "@/components/features/storefront/shared/StorefrontBaseProvider";

interface StorefrontClientProps {
  storeSlug: string;
  initialData?: PublicLandingData | null;
}

interface StoreSection {
  url?: string;
  description?: string;
  link?: string;
  videoUrl?: string;
  targetDate?: string;
  latitude?: number;
  longitude?: number;
  address?: string;
  zoom?: number;
  featureProducts?: boolean;
}

/** "https://www.example.com/a" -> "example.com", for untitled link sections. */
function linkHost(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
}

export function StorefrontClient({
  storeSlug,
  initialData,
}: StorefrontClientProps) {
  const {
    store,
    sections,
    categories,
    brandColor,
    currency,
    isLoading,
    isError,
  } = usePublicLanding(storeSlug, { initialData });
  const sp = useStorefrontPath();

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

  if (isError || !store) {
    notFound();
  }

  return (
    <div
      className="bg-background text-foreground flex flex-col"
    >
      {/* Hero Banner Section */}
      {store.bannerImage && (
        <div className="max-w-4xl mx-auto px-4 pt-4 w-full">
          {/* A banner, not a poster: wide and capped in height on desktop. */}
          <div className="relative aspect-[16/9] sm:aspect-[21/9] max-h-105 rounded-xl sm:rounded-3xl overflow-hidden">
            <Image
              src={store.bannerImage}
              alt={store.name}
              fill
              priority
              sizes="(max-width: 896px) 100vw, 896px"
              className="object-cover"
            />
          </div>
        </div>
      )}
      {store.showCategories && categories.length > 0 && (
        <ProductCategories categories={categories} />
      )}

      {/* Main Content Layout Sections */}
      <main className="max-w-4xl mx-auto px-4 py-6 w-full flex-1 space-y-8 pb-28">
        {sections.length === 0 ? (
          <div className="py-16 text-center space-y-2 border border-border rounded-2xl border-dashed">
            <p className="font-medium text-foreground">
              No items available right now
            </p>
            <p className="text-xs text-muted-foreground">
              Check back soon for new products.
            </p>
          </div>
        ) : (
          sections.map((section) => {
            const config = (section.config || {}) as StoreSection;

            if (section.type === STOREFRONT_SECTION_TYPE.LINK) {
              if (!config.url) return null;
              return (
                <section key={section.id} className="py-2">
                  <a
                    href={safeHref(config.url)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="block w-full rounded-2xl bg-primary/10 hover:bg-primary/15 border border-primary/20 p-5 text-center transition-all duration-200 group shadow-xs"
                  >
                    <span className="font-semibold text-base text-primary group-hover:underline flex items-center justify-center gap-2">
                      <span>{section.title || linkHost(config.url)}</span>
                      <span className="text-sm">↗</span>
                    </span>
                  </a>
                </section>
              );
            }

            if (section.type === STOREFRONT_SECTION_TYPE.TEXT) {
              if (!section.title && !config.description) return null;
              return (
                <Card key={section.id}>
                  <CardContent>
                    {section.title && (
                      <h3 className="font-bold text-lg text-foreground">
                        {section.title}
                      </h3>
                    )}
                    {config.description && (
                      <div className="text-sm text-muted-foreground whitespace-pre-wrap leading-relaxed">
                        {config.description}
                      </div>
                    )}
                  </CardContent>
                </Card>
              );
            }

            if (section.type === STOREFRONT_SECTION_TYPE.IMAGE) {
              if (!section.image) return null;
              const imgContent = (
                <div className="rounded-2xl overflow-hidden border border-border/80 relative group shadow-sm bg-muted/20">
                  <Image
                    src={section.image}
                    alt={section.title || store.name}
                    width={1200}
                    height={600}
                    className="w-full h-auto object-cover max-h-120"
                  />
                  {section.title && (
                    <div className="absolute inset-0 bg-linear-to-t from-black/70 via-transparent to-transparent flex items-end p-6">
                      <h3 className="font-bold text-xl text-white drop-shadow-md">
                        {section.title}
                      </h3>
                    </div>
                  )}
                </div>
              );
              return (
                <section key={section.id} className="py-1">
                  {config.link ? (
                    <a
                      href={safeHref(config.link)}
                      className="block transition-transform hover:scale-[1.005]"
                    >
                      {imgContent}
                    </a>
                  ) : (
                    imgContent
                  )}
                </section>
              );
            }

            if (section.type === STOREFRONT_SECTION_TYPE.VIDEO) {
              const videoUrl = safeMediaUrl(config.videoUrl);
              if (!videoUrl) return null;
              let embedUrl = videoUrl;
              if (embedUrl.includes("youtube.com/watch?v=")) {
                embedUrl = embedUrl.replace(
                  "youtube.com/watch?v=",
                  "youtube.com/embed/",
                );
              } else if (embedUrl.includes("youtu.be/")) {
                embedUrl = embedUrl.replace("youtu.be/", "youtube.com/embed/");
              } else if (
                embedUrl.includes("vimeo.com/") &&
                !embedUrl.includes("player.vimeo.com")
              ) {
                embedUrl = embedUrl.replace(
                  "vimeo.com/",
                  "player.vimeo.com/video/",
                );
              }
              return (
                <section key={section.id} className="space-y-3">
                  {section.title && (
                    <h3 className="font-semibold text-base sm:text-lg text-foreground">
                      {section.title}
                    </h3>
                  )}
                  <div className="aspect-video w-full rounded-2xl overflow-hidden border border-border/80 shadow-sm bg-black">
                    <iframe
                      src={embedUrl}
                      className="w-full h-full border-0"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                      title={section.title || "Video player"}
                    />
                  </div>
                </section>
              );
            }

            if (section.type === STOREFRONT_SECTION_TYPE.COUNTDOWN) {
              return (
                <section key={section.id} className="py-2">
                  <SectionCountdown
                    title={section.title}
                    description={config.description}
                    targetDate={config.targetDate}
                    imageUrl={section.image ?? undefined}
                  />
                </section>
              );
            }

            if (section.type === STOREFRONT_SECTION_TYPE.MAP) {
              const lat = config.latitude ?? 23.8103;
              const lng = config.longitude ?? 90.4125;
              const zoom = config.zoom ?? 15;
              const mapUrl = `https://www.google.com/maps?q=${lat},${lng}&z=${zoom}&output=embed`;
              return (
                <section key={section.id} className="space-y-3">
                  {section.title && (
                    <h3 className="font-semibold text-base sm:text-lg text-foreground">
                      {section.title}
                    </h3>
                  )}
                  {config.address && (
                    <p className="text-xs text-muted-foreground">
                      {config.address}
                    </p>
                  )}
                  <div className="aspect-video w-full rounded-2xl overflow-hidden border border-border/80 shadow-sm bg-muted">
                    <iframe
                      src={mapUrl}
                      className="w-full h-full border-0"
                      allowFullScreen
                      loading="lazy"
                      title="Store location map"
                    />
                  </div>
                </section>
              );
            }

            // PRODUCT_CATEGORY (or default)
            const products = section.products || [];
            if (products.length === 0) return null;

            const isGrid = section.layout === STOREFRONT_SECTION_LAYOUT.GRID;

            return (
              <section key={section.id} className="space-y-4">
                <div className="flex items-center justify-between border-b border-border pb-4 mb-5">
                  <h3 className="font-semibold text-base sm:text-lg text-foreground flex items-center gap-2">
                    <span>
                      {section.category?.name || section.title || "Products"}
                    </span>
                  </h3>
                  <span className="text-xs text-muted-foreground font-medium">
                    {products.length} {products.length === 1 ? "item" : "items"}
                  </span>
                </div>

                <div
                  className={
                    isGrid
                      ? "grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4 lg:gap-5"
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

                {/* A featured section shows only its first products. */}
                {config.featureProducts && section.category && (
                  <div className="flex justify-center">
                    <Button asChild variant="outline">
                      <Link href={sp(`/categories/${section.category.slug}`)}>
                        View all
                      </Link>
                    </Button>
                  </div>
                )}
              </section>
            );
          })
        )}
      </main>
    </div>
  );
}
