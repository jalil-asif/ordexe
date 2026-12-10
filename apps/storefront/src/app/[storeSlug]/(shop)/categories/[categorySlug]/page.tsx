import React from "react";
import type { Metadata } from "next";
import { CategoryProducts } from "@/components/features/storefront/category/CategoryProducts";
import { getCachedPublicCategoryProducts, getCachedPublicLandingData } from "@ordexe/shared/storefront-api/public";
import { getStorefrontBase } from "@/lib/storefront-base.server";
import { storefrontPath, storefrontUrl } from "@ordexe/shared/lib/storefront-path";
import { pageTitle, SHARE_PLACEHOLDER } from "@ordexe/shared/lib/seo";
import { richTextToPlainText } from "@ordexe/shared/lib/rich-text";
import { breadcrumbs, JsonLd } from "@/components/features/storefront/shared/JsonLd";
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
  const base = await getStorefrontBase(storeSlug);
  const canonical = storefrontPath(base, `/categories/${categorySlug}`);

  try {
    const { store, categories } = await getCachedPublicLandingData(storeSlug);
    const category = categories.find(
      (c) => c.slug === categorySlug || c.publicId === categorySlug,
    );
    const name =
      categorySlug === "all"
        ? "All products"
        : category?.name || categorySlug.replace(/-/g, " ");
    const description =
      richTextToPlainText(category?.description, 160) ||
      (categorySlug === "all"
        ? `Browse all products at ${store.name}.`
        : `Browse all products in ${name} at ${store.name}.`);
    // What the store shares on every page.
    const image = store.seoImage || SHARE_PLACEHOLDER;
    return {
      title: {
        absolute: pageTitle(name, store.name, store.showSeoBranding !== false),
      },
      description,
      alternates: { canonical },
      openGraph: {
        type: "website",
        url: canonical,
        siteName: store.name,
        title: name,
        description,
        images: [image],
      },
      twitter: {
        card: "summary_large_image",
        title: name,
        description,
        images: [image],
      },
    };
  } catch {
    // The store can't be read: the page itself shows what went wrong.
    return { title: categorySlug.replace(/-/g, " "), alternates: { canonical } };
  }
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

  const base = await getStorefrontBase(storeSlug);
  const category = initialLanding.categories.find(
    (c) => c.slug === categorySlug || c.publicId === categorySlug,
  );

  return (
    <>
      <JsonLd
        data={breadcrumbs([
          { name: "Home", url: storefrontUrl(base) },
          {
            name: category?.name ?? "All products",
            url: storefrontUrl(base, `/categories/${categorySlug}`),
          },
        ])}
      />
      <CategoryProducts
        storeSlug={storeSlug}
        categorySlug={categorySlug}
        category={category}
        landing={initialLanding}
        products={initialProducts}
        base={base}
      />
    </>
  );
}
