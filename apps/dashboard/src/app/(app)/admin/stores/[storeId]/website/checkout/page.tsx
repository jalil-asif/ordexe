import type { Metadata } from "next";
import { CheckoutManager } from "@/components/features/website/checkout/CheckoutManager";

export const metadata: Metadata = {
  title: "Checkout",
};

export default function CheckoutCustomizationPage() {
  return <CheckoutManager />;
}
