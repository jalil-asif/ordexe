import React from "react";
import type { Metadata } from "next";
import { CategoryProductsClient } from "@/components/features/storefront/category/CategoryProductsClient";
import { getCachedPublicCategoryProducts, getCachedPublicLandingData } from "@ordexe/shared/storefront-api/public";
import { getStorefrontBase } from "@/lib/storefront-base.server";
import { storefrontPath } from "@ordexe/shared/lib/storefront-path";
import { notFound } from "next/navigation";
import { orNotFound } from "@/lib/storefront-fetch";

interface PageProps {
  params: Promise<{
    storeSlug: string;
    categorySlug: string;
  }>;
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { storeSlug, categorySlug } = await params;
  const fallbackName = categorySlug.replace(/-/g, " ");

  let categoryName = fallbackName;
  let storeName = storeSlug.toUpperCase();
  try {
    const landing = await getCachedPublicLandingData(storeSlug);
    storeName = landing.store?.name || storeName;
    const category = landing.categories.find(
      (c) => c.slug === categorySlug || c.publicId === categorySlug,
    );
    categoryName = category?.name || fallbackName;
  } catch {
    // Fall back to slug-derived names
  }

  const base = await getStorefrontBase(storeSlug);
  return {
    title: `${categoryName}`,
    description: `Browse all products in ${categoryName} at ${storeName}.`,
    alternates: {
      canonical: storefrontPath(base, `/categories/${categorySlug}`),
    },
  };
}

export default async function StorefrontCategoriesPage({ params }: PageProps) {
  const { storeSlug, categorySlug } = await params;

  const [initialProducts, initialLanding] = await Promise.all([
    orNotFound(getCachedPublicCategoryProducts(storeSlug, categorySlug)),
    orNotFound(getCachedPublicLandingData(storeSlug)),
  ]);
  // Unknown or inactive categories come back as an empty list, not a 404.
  const exists =
    categorySlug === "all" ||
    initialLanding.categories.some(
      (c) => c.slug === categorySlug || c.publicId === categorySlug,
    );
  if (!exists) notFound();

  return (
    <CategoryProductsClient
      storeSlug={storeSlug}
      categorySlug={categorySlug}
      initialProducts={initialProducts}
      initialLanding={initialLanding}
    />
  );
}
