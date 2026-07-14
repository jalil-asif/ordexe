import type { Metadata } from "next";
import { CheckoutManager } from "@/components/features/website/checkout/CheckoutManager";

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

export default function CheckoutCustomizationPage() {
  return <CheckoutManager />;
}
