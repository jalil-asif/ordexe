import type { Metadata } from "next";
import { Access } from "@/components/guards/Access";
import { MenuManager } from "@/components/features/website/menu/MenuManager";
import { Permission } from "@/lib/permissions";

export const metadata: Metadata = {
  title: "Menu",
};

export default function MenuCustomizationPage() {
  return (
    <Access read={Permission.DESIGN_MENUS_READ} edit={Permission.DESIGN_MENUS_UPDATE}>
      <MenuManager />
    </Access>
  );
}
