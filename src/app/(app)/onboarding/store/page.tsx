import type { Metadata } from "next";
import { StoreWizard } from "@/components/features/onboarding/StoreWizard";

export const metadata: Metadata = {
  title: "Create Storefront . Ordexe",
  description:
    "Set up your store identity, link, and Bangladeshi currency preferences for your Ordexe storefront.",
};

export default function StorePage() {
  return <StoreWizard />;
}
