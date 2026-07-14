import React from "react";
import type { Metadata } from "next";
import { ProductDetailsClient } from "@/components/features/storefront/ProductDetailsClient";
import { getPublicProductDetail } from "@/services/storefront.service";

interface PageProps {
  params: Promise<{
    storeSlug: string;
    productSlugOrId: string;
  }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { storeSlug, productSlugOrId } = await params;
  try {
    const product = await getPublicProductDetail(storeSlug, productSlugOrId);
    return {
      title: `${product.name} | ${storeSlug.toUpperCase()}`,
      description: product.description || `Buy ${product.name} at ${storeSlug.toUpperCase()}`,
    };
  } catch {
    const formatted = productSlugOrId.replace(/-/g, " ");
    return {
      title: `${formatted.toUpperCase()} | ${storeSlug.toUpperCase()}`,
      description: `Product details on ${storeSlug.toUpperCase()}`,
    };
  }
}

export default async function StorefrontProductsDetailPage({ params }: PageProps) {
  const { storeSlug, productSlugOrId } = await params;
  return (
    <ProductDetailsClient
      storeSlug={storeSlug}
      productSlugOrId={productSlugOrId}
    />
  );
}
