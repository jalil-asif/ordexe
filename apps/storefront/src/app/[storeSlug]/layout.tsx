import React from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import NextTopLoader from "nextjs-toploader";
import { getCachedPublicLandingData } from "@ordexe/shared/storefront-api/public";
import { ApiError } from "@ordexe/shared/lib/https";
import { StorefrontBaseProvider } from "@/components/features/storefront/shared/StorefrontBaseProvider";
import { StoreSummaryProvider } from "@/components/features/storefront/shared/StoreSummaryProvider";
import { getBrandColor } from "@ordexe/shared/lib/format";
import { getStorefrontBase } from "@/lib/storefront-base.server";
import { storefrontOrigin, storefrontPath } from "@ordexe/shared/lib/storefront-path";
import { homeDescription, homeTitle, SHARE_PLACEHOLDER } from "@ordexe/shared/lib/seo";
import { NOINDEX } from "@/lib/page-metadata.server";

interface LayoutProps {
  children: React.ReactNode;
  params: Promise<{ storeSlug: string }>;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ storeSlug: string }>;
}): Promise<Metadata> {
  const { storeSlug } = await params;

  try {
    const landingData = await getCachedPublicLandingData(storeSlug);
    const store = landingData?.store;
    const base = await getStorefrontBase(storeSlug);

    const brand = store.showSeoBranding !== false;
    const name = store.name || "Storefront";
    const title = homeTitle(store.seoTitle, name, brand);
    const description = homeDescription(
      store.seoDescription || store.description,
      brand,
    );
    // Sharing: the store's image, else its SEO placeholder, else the plain Ordexe
    // image. Tab: its favicon, else its logo.
    const image = store.seoImage || SHARE_PLACEHOLDER;
    const icon = store.favicon || store.storeLogo;
    // The store's ownership checks. `other` writes each value as <meta name content>,
    // escaped, so a name with two values (two Search Console owners) gives two tags.
    const other: Record<string, string[]> = {};
    for (const { name, content } of store.customMeta ?? []) {
      (other[name] ??= []).push(content);
    }

    return {
      // Canonical host: the custom domain when active, else the subdomain.
      metadataBase: new URL(storefrontOrigin(base)),
      alternates: { canonical: storefrontPath(base, "/") },
      title,
      description,
      icons: icon
        ? { icon, shortcut: icon, apple: store.storeLogo || icon }
        : { icon: "/favicon.ico" },
      // Every page below inherits this, unless it sets its own robots. An open
      // store leaves the key out: `robots: undefined` would erase the root layout's.
      ...(store.allowIndexing === false || store.meta?.disableStore
        ? { robots: NOINDEX }
        : {}),
      other,
      openGraph: {
        type: "website",
        url: storefrontPath(base, "/"),
        siteName: name,
        title,
        description,
        images: [image],
      },
      twitter: {
        card: "summary_large_image",
        title,
        description,
        images: [image],
      },
    };
  } catch (error) {
    // No such store: the 404 page, not metadata for it. Any other failure
    // (an outage) falls back to a plain title.
    if (error instanceof ApiError && error.status === 404) notFound();
    return {
      title: "Storefront",
    };
  }
}

/**
 * Around every page of a store, its 404 page included: the base address, the
 * store's summary for that 404 page, and the "unavailable" screen. The banner,
 * header and footer are in (shop), so the 404 page has none of them.
 */
export default async function StorefrontLayout({
  children,
  params,
}: LayoutProps) {
  const { storeSlug } = await params;
  const base = await getStorefrontBase(storeSlug);

  let landingData = null;
  try {
    landingData = await getCachedPublicLandingData(storeSlug);
  } catch (error) {
    // No such store: the 404 page, whichever page of it was asked for. Any
    // other failure (an outage) is left to the pages to retry; the header's
    // own retry is HeaderRetry.
    if (error instanceof ApiError && error.status === 404) notFound();
  }

  if (landingData?.store?.meta?.disableStore) {
    return (
      <StorefrontBaseProvider value={base}>
        <div className="min-h-screen bg-background flex flex-col items-center justify-center p-4 text-center">
          <h1 className="text-3xl font-bold mb-2">Store Unavailable</h1>
          <p className="text-muted-foreground">
            This store is currently unavailable. Please check back later.
          </p>
        </div>
      </StorefrontBaseProvider>
    );
  }

  const brandColor = getBrandColor(landingData?.store?.brandColor);
  const summary = landingData
    ? {
        name: landingData.store.name,
        logo: landingData.store.storeLogo,
        brandColor,
      }
    : null;

  return (
    <StorefrontBaseProvider value={base}>
      {/* The bar between pages, in the store's brand color. */}
      <NextTopLoader color={brandColor} showSpinner={false} />
      <StoreSummaryProvider value={summary}>{children}</StoreSummaryProvider>
    </StorefrontBaseProvider>
  );
}
