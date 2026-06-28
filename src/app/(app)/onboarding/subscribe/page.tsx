import type { Metadata } from "next";
import { SubscribeWizard } from "@/components/features/onboarding/SubscribeWizard";

export const metadata: Metadata = {
  title: "Activate Subscription . Ordexe",
  description:
    "Start your ৳100 trial to unlock the full power of Ordexe meta storefronts and commerce engine.",
};

export default function SubscribePage() {
  return <SubscribeWizard />;
}
