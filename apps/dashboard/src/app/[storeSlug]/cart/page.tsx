import React from "react";
import type { Metadata } from "next";
import { CartClient } from "@/components/features/storefront/cart/CartClient";
import { getCachedPublicLandingData } from "@ordexe/shared/storefront-api/public";

interface PageProps {
  params: Promise<{
    storeSlug: string;
  }>;
}

export async function generateMetadata(): Promise<Metadata> {
  return {
    title: `Shopping Bag`,
    description: "Review your shopping bag and proceed to checkout.",
  };
}

export default async function StorefrontCartPage({ params }: PageProps) {
  const { storeSlug } = await params;

  // Deduped with the layout's fetch; hydrates the client landing query.
  const initialLanding = await getCachedPublicLandingData(storeSlug).catch(
    () => null,
  );

  return <CartClient storeSlug={storeSlug} initialLanding={initialLanding} />;
}
