import React from "react";
import type { Metadata } from "next";
import { CheckoutClient } from "@/components/features/storefront/CheckoutClient";

interface PageProps {
  params: Promise<{
    storeSlug: string;
  }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { storeSlug } = await params;
  return {
    title: `${storeSlug.toUpperCase()} | Confirm Order`,
    description: "Enter your delivery details and place your order directly via WhatsApp.",
  };
}

export default async function StorefrontCheckoutPage({ params }: PageProps) {
  const { storeSlug } = await params;
  return <CheckoutClient storeSlug={storeSlug} />;
}
