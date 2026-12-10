import React from "react";
import { StorefrontHeader } from "@/components/features/storefront/shared/StorefrontHeader";
import { HeaderRetry } from "@/components/features/storefront/shared/HeaderRetry";
import { StorefrontFooter } from "@/components/features/storefront/shared/StorefrontFooter";
import { HideOnCart } from "@/components/features/storefront/shared/HideOnCart";
import { getCachedPublicLandingData } from "@ordexe/shared/storefront-api/public";
import { getStorefrontBase } from "@/lib/storefront-base.server";

/** The store's own pages: its banner, header and footer around them. Its 404 page is outside. */
export default async function ShopLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ storeSlug: string }>;
}) {
  const { storeSlug } = await params;
  const base = await getStorefrontBase(storeSlug);
  // The layout above has already turned an unknown store into a 404, and both
  // share one request, so this is not a second call. An outage leaves no data.
  const landingData = await getCachedPublicLandingData(storeSlug).catch(() => null);
  const store = landingData?.store;

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col">
      {store?.meta?.disableCheckout && (
        <div className="bg-destructive text-white text-center py-2 px-4 text-sm font-medium">
          Temporarily closed
        </div>
      )}
      {/* The header is drawn on the server. A copy that fetched the store in
          the browser would cost every page the phone library, so while the
          API is down the server is asked again instead. */}
      {landingData ? (
        <StorefrontHeader
          storeSlug={storeSlug}
          base={base}
          store={landingData.store}
          menus={landingData.menus}
          categories={landingData.categories}
        />
      ) : (
        <HeaderRetry />
      )}
      <div className="flex-1 flex flex-col">{children}</div>
      <HideOnCart>
        <StorefrontFooter store={store} />
      </HideOnCart>
    </div>
  );
}
