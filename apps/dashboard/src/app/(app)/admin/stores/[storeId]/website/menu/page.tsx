import type { Metadata } from "next";
import { MenuManager } from "@/components/features/website/menu/MenuManager";

export const metadata: Metadata = {
  title: "Menu",
};

export default function MenuCustomizationPage() {
  return <MenuManager />;
}
