import type { Metadata } from "next";
import { Access } from "@/components/guards/Access";
import { StorefrontManager } from "@/components/features/website/storefront/StorefrontManager";
import { Permission } from "@/lib/permissions";

export const metadata: Metadata = {
  title: "Storefront",
};

export default function StorefrontCustomizationPage() {
  return (
    <Access read={Permission.DESIGN_SECTIONS_READ} edit={Permission.DESIGN_SECTIONS_UPDATE}>
      <StorefrontManager />
    </Access>
  );
}
