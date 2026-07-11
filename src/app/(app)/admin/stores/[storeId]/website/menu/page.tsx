import type { Metadata } from "next";
import { MenuManager } from "@/components/features/website/MenuManager";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ storeId: string }>;
}): Promise<Metadata> {
  const { storeId } = await params;
  return {
    title: `Navigation Menu (${storeId}) | Ordexe`,
    description: "Customize navigation links and tabs on your public storefront.",
  };
}

export default async function MenuCustomizationPage({
  params,
}: {
  params: Promise<{ storeId: string }>;
}) {
  const { storeId } = await params;
  return <MenuManager storeId={storeId} />;
}
