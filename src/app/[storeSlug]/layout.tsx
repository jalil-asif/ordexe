import React from "react";
import { StorefrontHeader } from "@/components/features/storefront/shared/StorefrontHeader";
import { StorefrontFooter } from "@/components/features/storefront/shared/StorefrontFooter";
import { getCachedPublicLandingData } from "@/services/storefront.service";

interface LayoutProps {
  children: React.ReactNode;
  params: Promise<{ storeSlug: string }>;
}

export default async function StorefrontLayout({ children, params }: LayoutProps) {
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
      <StorefrontFooter
        storeSlug={storeSlug}
        store={landingData?.store}
      />
    </div>
  );
}
