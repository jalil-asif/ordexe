import React from "react";
import type { Metadata } from "next";
import { ProductDetailsClient } from "@/components/features/storefront/product/ProductDetailsClient";
import { getCachedPublicLandingData, getCachedPublicProductDetail } from "@ordexe/shared/storefront-api/public";
import { richTextToPlainText } from "@ordexe/shared/lib/rich-text";
import { getStorefrontBase } from "@/lib/storefront-base.server";
import { storefrontOrigin, storefrontPath } from "@ordexe/shared/lib/storefront-path";
import { orNotFound } from "@/lib/storefront-fetch";

interface PageProps {
  params: Promise<{
    storeSlug: string;
    productSlugOrId: string;
  }>;
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { storeSlug, productSlugOrId: productSlugOrPublicId } = await params;
  const base = await getStorefrontBase(storeSlug);
  try {
    const product = await getCachedPublicProductDetail(
      storeSlug,
      productSlugOrPublicId,
    );
    const canonical = storefrontPath(
      base,
      `/products/${product.slug ?? productSlugOrPublicId}`,
    );
    // Link previews (WhatsApp, Facebook) show the product's first photo.
    const firstImage = product.images?.[0];
    const imageUrl =
      typeof firstImage === "string" ? firstImage : firstImage?.url;
    return {
      title: `${product.name}`,
      alternates: { canonical },
      openGraph: {
        url: canonical,
        title: product.name,
        images: imageUrl ? [imageUrl] : undefined,
      },
      description:
        richTextToPlainText(product.description, 160) ||
        `Buy ${product.name} online.`,
    };
  } catch {
    // The page itself renders the store's not-found page.
    return { title: "Product not found" };
  }
}

export default async function StorefrontProductsDetailPage({
  params,
}: PageProps) {
  const { storeSlug, productSlugOrId: productSlugOrPublicId } = await params;

  // Both fetches are per-request deduped: the product with generateMetadata,
  // the landing data with the storefront layout. Hydrating the client queries
  // means the page renders with content immediately instead of skeletons.
  const [initialProduct, initialLanding] = await Promise.all([
    orNotFound(getCachedPublicProductDetail(storeSlug, productSlugOrPublicId)),
    getCachedPublicLandingData(storeSlug).catch(() => null),
  ]);

  const base = await getStorefrontBase(storeSlug);
  const url =
    storefrontOrigin(base) +
    storefrontPath(base, `/products/${initialProduct.slug ?? productSlugOrPublicId}`);
  const variantPrices = (initialProduct.variants ?? [])
    .map((v) => Number(v.price))
    .filter((price) => Number.isFinite(price) && price > 0);
  // Product rich results in search: name, photos, price and availability.
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: initialProduct.name,
    image: (initialProduct.images ?? [])
      .map((img) => (typeof img === "string" ? img : img.url))
      .filter(Boolean),
    description:
      richTextToPlainText(initialProduct.description, 5000) || undefined,
    offers: {
      url,
      priceCurrency: initialLanding?.store?.currency || "BDT",
      availability: initialProduct.isSoldOut
        ? "https://schema.org/OutOfStock"
        : "https://schema.org/InStock",
      // With variants the shopper pays a variant's price: give the range.
      ...(variantPrices.length > 0
        ? {
            "@type": "AggregateOffer",
            lowPrice: Math.min(...variantPrices),
            highPrice: Math.max(...variantPrices),
            offerCount: variantPrices.length,
          }
        : { "@type": "Offer", price: Number(initialProduct.price ?? 0) }),
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        // JSON.stringify escapes quotes; "<" is escaped so a product name
        // cannot close the script tag.
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
        }}
      />
      <ProductDetailsClient
        storeSlug={storeSlug}
        productSlugOrPublicId={productSlugOrPublicId}
        initialProduct={initialProduct}
        initialLanding={initialLanding}
      />
    </>
  );
}
