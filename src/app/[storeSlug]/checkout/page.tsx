import React from "react";
import type { Metadata } from "next";
import { CheckoutClient } from "@/components/features/storefront/checkout/CheckoutClient";
import {
  getCachedPublicCheckoutConfig,
  getCachedPublicLandingData,
} from "@/services/storefront.service";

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

  const [initialLanding, initialCheckoutConfig] = await Promise.all([
    getCachedPublicLandingData(storeSlug).catch(() => null),
    getCachedPublicCheckoutConfig(storeSlug).catch(() => null),
  ]);

  return (
    <CheckoutClient
      storeSlug={storeSlug}
      initialLanding={initialLanding}
      initialCheckoutConfig={initialCheckoutConfig}
    />
  );
}
