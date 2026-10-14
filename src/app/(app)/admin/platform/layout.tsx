import type { PropsWithChildren } from "react";
import { StorePortalNavbar } from "@/components/features/stores/StorePortalNavbar";
import { PlatformAdminGuard } from "@/components/guards/PlatformAdminGuard";

/** Platform-level admin area (Ordexe staff), outside any single store. */
export default function PlatformLayout({ children }: PropsWithChildren) {
  return (
    <PlatformAdminGuard>
      <StorePortalNavbar />
      <div className="px-4 sm:px-6 pb-12 max-w-6xl w-full mx-auto">{children}</div>
    </PlatformAdminGuard>
  );
}
