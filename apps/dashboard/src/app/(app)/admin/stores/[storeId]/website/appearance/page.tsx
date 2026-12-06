import type { Metadata } from "next";
import { Access } from "@/components/guards/Access";
import { AppearanceManager } from "@/components/features/website/appearance/AppearanceManager";
import { Permission } from "@/lib/permissions";

export const metadata: Metadata = {
  title: "Appearance",
};

export default function AppearanceCustomizationPage() {
  return (
    <Access read={Permission.DESIGN_APPEARANCE_READ} edit={Permission.DESIGN_APPEARANCE_UPDATE}>
      <AppearanceManager />
    </Access>
  );
}
