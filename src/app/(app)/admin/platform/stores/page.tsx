import type { Metadata } from "next";
import { PlatformStoresView } from "@/components/features/platform/stores/PlatformStoresView";

export const metadata: Metadata = {
  title: "Stores | Ordexe",
  description: "Browse stores and manage their plans",
};

export default function PlatformStoresPage() {
  return <PlatformStoresView />;
}
