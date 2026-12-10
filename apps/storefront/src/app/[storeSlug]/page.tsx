import { StorefrontHome } from "@/components/features/storefront/landing/StorefrontHome";
import { getCachedPublicLandingData } from "@ordexe/shared/storefront-api/public";
import { getStorefrontBase } from "@/lib/storefront-base.server";
import { orNotFound } from "@/lib/storefront-fetch";

export default async function StorefrontPage({
  params,
}: {
  params: Promise<{ storeSlug: string }>;
}) {
  const { storeSlug } = await params;

  const [landing, base] = await Promise.all([
    orNotFound(getCachedPublicLandingData(storeSlug)),
    getStorefrontBase(storeSlug),
  ]);

  return <StorefrontHome storeSlug={storeSlug} landing={landing} base={base} />;
}
