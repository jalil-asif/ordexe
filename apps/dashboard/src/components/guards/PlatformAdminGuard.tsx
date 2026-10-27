"use client";

import type { ReactNode } from "react";
import { useAuth } from "@/hooks/use-auth";
import { PLATFORM_ROLE } from "@/types/user";
import { FullPageLoader } from "./FullPageLoader";

/**
 * Restricts UI to platform administrators. Display-only: the API enforces
 * the same rule on every platform endpoint.
 */
export function PlatformAdminGuard({ children }: { children: ReactNode }) {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return <FullPageLoader />;
  }

  if (user?.platformRole !== PLATFORM_ROLE.ADMIN) {
    return (
      <div className="flex flex-col items-center justify-center p-12 text-center">
        <h2 className="text-2xl font-semibold mb-2">Access Denied</h2>
        <p className="text-muted-foreground">
          Only platform administrators can view this page.
        </p>
      </div>
    );
  }

  return <>{children}</>;
}
