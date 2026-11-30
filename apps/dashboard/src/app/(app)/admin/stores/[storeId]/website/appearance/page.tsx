import type { Metadata } from "next";
import { AppearanceManager } from "@/components/features/website/appearance/AppearanceManager";

export const metadata: Metadata = {
  title: "Appearance",
};

export default function AppearanceCustomizationPage() {
  return <AppearanceManager />;
}
