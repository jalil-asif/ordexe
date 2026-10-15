import React from "react";
import type { Metadata } from "next";
import { CategoryProductsClient } from "@/components/features/storefront/category/CategoryProductsClient";
import {
  getCachedPublicCategoryProducts,
  getCachedPublicLandingData,
} from "@/services/storefront.service";
import { getStorefrontBase } from "@/lib/storefront-base.server";
import { storefrontPath } from "@/lib/storefront-path";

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
      (c) => c.slug === categorySlug || c.id === categorySlug,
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
    getCachedPublicCategoryProducts(storeSlug, categorySlug).catch(() => null),
    getCachedPublicLandingData(storeSlug).catch(() => null),
  ]);

  return (
    <CategoryProductsClient
      storeSlug={storeSlug}
      categorySlug={categorySlug}
      initialProducts={initialProducts}
      initialLanding={initialLanding}
    />
  );
}
