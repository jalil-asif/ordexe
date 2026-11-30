import type { Metadata } from "next";
import { StoreList } from "@/components/features/stores/StoreList";
import { StorePortalNavbar } from "@/components/features/stores/StorePortalNavbar";

export const metadata: Metadata = {
  title: "Your stores",
};

export default function StoresPage() {
  return (
    <>
      <StorePortalNavbar />
      <StoreList />
    </>
  );
}
