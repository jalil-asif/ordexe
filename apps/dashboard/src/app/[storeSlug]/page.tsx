import { StorefrontClient } from "@/components/features/storefront/landing/StorefrontClient";
import { getCachedPublicLandingData } from "@ordexe/shared/storefront-api/public";
import { orNotFound } from "@/lib/storefront-fetch";

export default async function StorefrontPage({
  params,
}: {
  params: Promise<{ storeSlug: string }>;
}) {
  const { storeSlug } = await params;

  const initialLandingData = await orNotFound(
    getCachedPublicLandingData(storeSlug),
  );

  return (
    <StorefrontClient storeSlug={storeSlug} initialData={initialLandingData} />
  );
}
