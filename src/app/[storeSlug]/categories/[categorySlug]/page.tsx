import React from "react";
import type { Metadata } from "next";
import { CategoryProductsClient } from "@/components/features/storefront/CategoryProductsClient";

interface PageProps {
  params: Promise<{
    storeSlug: string;
    categorySlug: string;
  }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { storeSlug, categorySlug } = await params;
  const formattedCategory = categorySlug.replace(/-/g, " ");
  return {
    title: `${formattedCategory.toUpperCase()} | ${storeSlug.toUpperCase()}`,
    description: `Browse all products in ${formattedCategory} at ${storeSlug.toUpperCase()}.`,
  };
}

export default async function StorefrontCategoriesPage({ params }: PageProps) {
  const { storeSlug, categorySlug } = await params;
  return (
    <CategoryProductsClient
      storeSlug={storeSlug}
      categorySlug={categorySlug}
    />
  );
}
