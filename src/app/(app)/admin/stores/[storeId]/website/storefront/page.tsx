import type { Metadata } from "next";
import { StorefrontManager } from "@/components/features/website/StorefrontManager";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ storeId: string }>;
}): Promise<Metadata> {
  const { storeId } = await params;
  return {
    title: `Storefront Design (${storeId}) | Ordexe`,
    description: "Manage product layout sections (list vs grid) on your landing page.",
  };
}

export default async function StorefrontCustomizationPage({
  params,
}: {
  params: Promise<{ storeId: string }>;
}) {
  const { storeId } = await params;
  return <StorefrontManager storeId={storeId} />;
}
