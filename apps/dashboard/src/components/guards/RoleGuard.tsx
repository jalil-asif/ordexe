"use client";

import { ReactNode } from "react";
import { useStoreMemberRole } from "@/hooks/use-team";
import { STORE_ROLE, type StoreRole } from "@/types/team";

interface RoleGuardProps {
  storePublicId: string;
  requiredRoles: StoreRole[];
  children: ReactNode;
  fallback?: ReactNode;
}

/**
 * Guards store-level UI based on the user's cached membership for that store.
 * Display-only: the backend re-checks permissions on every request.
 * Owners are treated as ADMIN for UI purposes.
 */
export function RoleGuard({
  storePublicId,
  requiredRoles,
  children,
  fallback,
}: RoleGuardProps) {
  const { data, isLoading, isError } = useStoreMemberRole(storePublicId);

  if (isLoading) {
    return (
      <div className="p-12 text-center text-sm font-medium text-muted-foreground animate-pulse">
        Loading...
      </div>
    );
  }

  const effectiveRole: StoreRole | null = data
    ? data.isOwner
      ? STORE_ROLE.ADMIN
      : data.role
    : null;
  const hasAccess =
    !isError && effectiveRole !== null && requiredRoles.includes(effectiveRole);

  if (!hasAccess) {
    return fallback ? (
      <>{fallback}</>
    ) : (
      <div className="flex flex-col items-center justify-center p-12 text-center">
        <h2 className="text-2xl font-semibold mb-2">Access Denied</h2>
        <p className="text-muted-foreground">
          You do not have the required permissions to view this page.
        </p>
      </div>
    );
  }

  return <>{children}</>;
}
