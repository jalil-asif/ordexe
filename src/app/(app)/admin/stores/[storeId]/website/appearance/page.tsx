import type { Metadata } from "next";
import { AppearanceManager } from "@/components/features/website/appearance/AppearanceManager";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ storeId: string }>;
}): Promise<Metadata> {
  const { storeId } = await params;
  return {
    title: `Appearance & Brand (${storeId}) | Ordexe`,
    description: "Customize colors, logos, banner announcements, and currency.",
  };
}

export default function AppearanceCustomizationPage() {
  return <AppearanceManager />;
}
