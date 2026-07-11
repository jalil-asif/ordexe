import React from "react";
import type { Metadata } from "next";
import { CartClient } from "@/components/features/storefront/CartClient";

interface PageProps {
  params: Promise<{
    storeSlug: string;
  }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { storeSlug } = await params;
  return {
    title: `${storeSlug.toUpperCase()} | Shopping Bag`,
    description: "Review your shopping bag and proceed to checkout.",
  };
}

export default async function StorefrontCartPage({ params }: PageProps) {
  const { storeSlug } = await params;
  return <CartClient storeSlug={storeSlug} />;
}
