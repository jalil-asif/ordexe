import React from "react";
import type { Metadata } from "next";
import { ProductDetailsClient } from "@/components/features/storefront/product/ProductDetailsClient";
import { getCachedPublicLandingData, getCachedPublicProductDetail } from "@ordexe/shared/storefront-api/public";
import { richTextToPlainText } from "@ordexe/shared/lib/rich-text";
import { getStorefrontBase } from "@/lib/storefront-base.server";
import { storefrontPath, storefrontUrl } from "@ordexe/shared/lib/storefront-path";
import { pageTitle, SHARE_PLACEHOLDER } from "@ordexe/shared/lib/seo";
import { breadcrumbs, JsonLd } from "@/components/features/storefront/shared/JsonLd";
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
    // Both are per-request deduped with the layout and the page.
    const [product, landing] = await Promise.all([
      getCachedPublicProductDetail(storeSlug, productSlugOrPublicId),
      getCachedPublicLandingData(storeSlug).catch(() => null),
    ]);
    const store = landing?.store;
    const canonical = storefrontPath(
      base,
      `/products/${product.slug ?? productSlugOrPublicId}`,
    );
    // Link previews (WhatsApp, Facebook) show the product's first photo,
    // else what the store shares (its image, else the Ordexe card).
    const firstImage = product.images?.[0];
    const image =
      (typeof firstImage === "string" ? firstImage : firstImage?.url) ||
      store?.seoImage ||
      SHARE_PLACEHOLDER;
    const description =
      richTextToPlainText(product.description, 160) ||
      `Buy ${product.name} online.`;
    return {
      title: store
        ? { absolute: pageTitle(product.name, store.name, store.showPoweredBy !== false) }
        : product.name,
      description,
      alternates: { canonical },
      openGraph: {
        type: "website",
        url: canonical,
        siteName: store?.name,
        title: product.name,
        description,
        images: [image],
      },
      twitter: {
        card: "summary_large_image",
        title: product.name,
        description,
        images: [image],
      },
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
  const url = storefrontUrl(
    base,
    `/products/${initialProduct.slug ?? productSlugOrPublicId}`,
  );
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
      <JsonLd data={jsonLd} />
      <JsonLd
        data={breadcrumbs([
          { name: "Home", url: storefrontUrl(base) },
          { name: initialProduct.name, url },
        ])}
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
