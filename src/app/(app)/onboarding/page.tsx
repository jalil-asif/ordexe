import type { Metadata } from "next";
import { OnboardingWizard } from "@/components/features/onboarding/OnboardingWizard";

export const metadata: Metadata = {
  title: "Onboarding | Ordexe",
  description:
    "Select your primary industry to configure your Ordexe storefront environment.",
};

export default function OnboardingPage() {
  return <OnboardingWizard />;
}
