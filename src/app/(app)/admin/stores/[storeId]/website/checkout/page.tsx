import type { Metadata } from "next";
import { CheckoutManager } from "@/components/features/website/CheckoutManager";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ storeId: string }>;
}): Promise<Metadata> {
  const { storeId } = await params;
  return {
    title: `Checkout Customization (${storeId}) | Ordexe`,
    description: "Customize checkout form fields shown to your customers.",
  };
}

export default async function CheckoutCustomizationPage({
  params,
}: {
  params: Promise<{ storeId: string }>;
}) {
  const { storeId } = await params;
  return <CheckoutManager storeId={storeId} />;
}
