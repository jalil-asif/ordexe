import type { Metadata } from "next";
import { StorefrontClient } from "@/components/features/storefront/StorefrontClient";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ storeSlug: string }>;
}): Promise<Metadata> {
  const { storeSlug } = await params;
  return {
    title: `${storeSlug.toUpperCase()} | Storefront`,
    description: "Shop quality products online with instant guest checkout to WhatsApp.",
  };
}

export default async function PublicStorefrontPage({
  params,
}: {
  params: Promise<{ storeSlug: string }>;
}) {
  const { storeSlug } = await params;

  return <StorefrontClient storeSlug={storeSlug} />;
}
