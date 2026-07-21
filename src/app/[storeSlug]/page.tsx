import { StorefrontClient } from "@/components/features/storefront/landing/StorefrontClient";
import { getCachedPublicLandingData } from "@/services/storefront.service";

export default async function StorefrontPage({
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
    <StorefrontClient storeSlug={storeSlug} initialData={initialLandingData} />
  );
}
