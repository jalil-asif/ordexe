import React from "react";
import type { Metadata } from "next";
import { ProductDetailsClient } from "@/components/features/storefront/product/ProductDetailsClient";
import {
  getCachedPublicLandingData,
  getCachedPublicProductDetail,
} from "@/services/storefront.service";
import { richTextToPlainText } from "@/lib/rich-text";
import { getStorefrontBase } from "@/lib/storefront-base.server";
import { storefrontPath } from "@/lib/storefront-path";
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
  const { storeSlug, productSlugOrId } = await params;
  const base = await getStorefrontBase(storeSlug);
  try {
    const product = await getCachedPublicProductDetail(
      storeSlug,
      productSlugOrId,
    );
    const canonical = storefrontPath(
      base,
      `/products/${product.slug ?? productSlugOrId}`,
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
        `Buy ${product.name} at ${storeSlug.toUpperCase()}`,
    };
  } catch {
    const formatted = productSlugOrId.replace(/-/g, " ");
    return {
      title: `${formatted.toUpperCase()} | ${storeSlug.toUpperCase()}`,
      description: `Product details on ${storeSlug.toUpperCase()}`,
    };
  }
}

export default async function StorefrontProductsDetailPage({
  params,
}: PageProps) {
  const { storeSlug, productSlugOrId } = await params;

  // Both fetches are per-request deduped: the product with generateMetadata,
  // the landing data with the storefront layout. Hydrating the client queries
  // means the page renders with content immediately instead of skeletons.
  const [initialProduct, initialLanding] = await Promise.all([
    orNotFound(getCachedPublicProductDetail(storeSlug, productSlugOrId)),
    getCachedPublicLandingData(storeSlug).catch(() => null),
  ]);

  return (
    <ProductDetailsClient
      storeSlug={storeSlug}
      productSlugOrId={productSlugOrId}
      initialProduct={initialProduct}
      initialLanding={initialLanding}
    />
  );
}
