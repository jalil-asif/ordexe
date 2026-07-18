import type { Metadata } from "next";
import { StorefrontClient } from "@/components/features/storefront/landing/StorefrontClient";
import { getCachedPublicLandingData } from "@/services/storefront.service";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ storeSlug: string }>;
}): Promise<Metadata> {
  const { storeSlug } = await params;
  try {
    const data = await getCachedPublicLandingData(storeSlug);
    const storeName = data.store?.name || storeSlug.toUpperCase();
    const description =
      data.store?.description ||
      "Shop quality products online with instant guest checkout to WhatsApp.";
    const storeLogo = data.store?.storeLogo || data.store?.profileImage;

    return {
      title: `${storeName} | Storefront`,
      description,
      openGraph: {
        title: `${storeName} | Storefront`,
        description,
        images: storeLogo ? [storeLogo] : [],
      },
    };
  } catch {
    return {
      title: `${storeSlug.toUpperCase()} | Storefront`,
      description: "Shop quality products online with instant guest checkout to WhatsApp.",
    };
  }
}

export default async function PublicStorefrontPage({
  params,
}: {
  params: Promise<{ storeSlug: string }>;
}) {
  const { storeSlug } = await params;

  let initialLandingData = null;
  try {
    initialLandingData = await getCachedPublicLandingData(storeSlug);
  } catch {
    // If SSR fetch fails or store is inactive, client will handle gracefully
  }

  return (
    <StorefrontClient
      storeSlug={storeSlug}
      initialData={initialLandingData}
    />
  );
}
