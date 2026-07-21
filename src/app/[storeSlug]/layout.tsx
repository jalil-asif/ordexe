import React from "react";
import type { Metadata } from "next";
import { StorefrontHeader } from "@/components/features/storefront/shared/StorefrontHeader";
import { StorefrontFooter } from "@/components/features/storefront/shared/StorefrontFooter";
import { getCachedPublicLandingData } from "@/services/storefront.service";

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

    if (!store) {
      return {
        title: "Storefront",
      };
    }

    const brandLogo = store.storeLogo || store.profileImage || "/favicon.ico";

    return {
      title: {
        default: `${store.name || "Storefront"} - Ordexe`,
        template: `%s | ${store.name || "Storefront"}`,
      },
      description:
        store.description ||
        `Welcome to ${store.name || "our storefront"}. Explore and shop our online catalog.`,
      icons:
        brandLogo !== "/favicon.ico"
          ? {
              icon: [
                { url: brandLogo, type: "image/png", sizes: "32x32" },
                { url: brandLogo, type: "image/png", sizes: "16x16" },
                { url: brandLogo, sizes: "any" },
              ],
              shortcut: [{ url: brandLogo, type: "image/png" }],
              apple: [{ url: brandLogo, sizes: "180x180", type: "image/png" }],
            }
          : { icon: "/favicon.ico" },
      openGraph: {
        title: store.name || "Storefront",
        description:
          store.description ||
          `Welcome to ${store.name || "our storefront"}. Explore and shop our online catalog.`,
        images: brandLogo !== "/favicon.ico" ? [brandLogo] : [],
      },
    };
  } catch {
    return {
      title: "Storefront",
    };
  }
}

export default async function StorefrontLayout({
  children,
  params,
}: LayoutProps) {
  const { storeSlug } = await params;

  let landingData = null;
  try {
    landingData = await getCachedPublicLandingData(storeSlug);
  } catch {
    // If SSR fetch fails, client components will gracefully fallback
  }

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col selection:bg-primary/20">
      <StorefrontHeader
        storeSlug={storeSlug}
        store={landingData?.store}
        menus={landingData?.menus}
      />
      <div className="flex-1 flex flex-col">{children}</div>
      <StorefrontFooter storeSlug={storeSlug} store={landingData?.store} />
    </div>
  );
}
