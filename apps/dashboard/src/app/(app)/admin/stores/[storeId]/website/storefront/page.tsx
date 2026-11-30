import type { Metadata } from "next";
import { StorefrontManager } from "@/components/features/website/storefront/StorefrontManager";

export const metadata: Metadata = {
  title: "Storefront",
};

export default function StorefrontCustomizationPage() {
  return <StorefrontManager />;
}
