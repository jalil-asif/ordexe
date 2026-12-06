import type { Metadata } from "next";
import { Access } from "@/components/guards/Access";
import { CheckoutManager } from "@/components/features/website/checkout/CheckoutManager";
import { Permission } from "@/lib/permissions";

export const metadata: Metadata = {
  title: "Checkout",
};

export default function CheckoutCustomizationPage() {
  return (
    <Access read={Permission.DESIGN_CHECKOUT_FIELDS_READ} edit={Permission.DESIGN_CHECKOUT_FIELDS_UPDATE}>
      <CheckoutManager />
    </Access>
  );
}
