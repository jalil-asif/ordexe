import type { Metadata } from "next";
import { StoreList } from "@/components/features/stores/StoreList";

export const metadata: Metadata = {
  title: "Stores | Ordexe",
  description: "Manage all your storefronts, orders, and payment configurations.",
};

export default function StoresPage() {
  return <StoreList />;
}
