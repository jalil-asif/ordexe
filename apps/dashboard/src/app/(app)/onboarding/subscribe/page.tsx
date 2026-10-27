import type { Metadata } from "next";
import { SubscribeWizard } from "@/components/features/onboarding/SubscribeWizard";

export const metadata: Metadata = {
  title: "Choose your plan | Ordexe",
  description:
    "Start free on Basic or upgrade to Business with bKash or Nagad to unlock unlimited orders and more.",
};

export default function SubscribePage() {
  return <SubscribeWizard />;
}
