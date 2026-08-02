"use client";

import { ReactNode } from "react";
// import { StoreRole } from "@/types/store"; // Replace with actual path once available

/**
 * Expected to match the backend StoreRole enum
 */
export enum StoreRole {
  OWNER = 'OWNER',
  ADMIN = 'ADMIN',
  MANAGER = 'MANAGER',
  SUPPORT = 'SUPPORT',
}

interface RoleGuardProps {
  storeId: string;
  requiredRoles: StoreRole[];
  children: ReactNode;
  fallback?: ReactNode;
}

/**
 * Guards store-level pages based on the user's role in that specific store.
 * 
 * NOTE: This is prepared for future use. It needs to be wired up to a 
 * hook/service that fetches the user's role for the given storeId.
 * 
 * Example usage:
 * <RoleGuard storeId={storeId} requiredRoles={[StoreRole.OWNER, StoreRole.ADMIN]}>
 *   <SettingsPage />
 * </RoleGuard>
 */
export function RoleGuard({ storeId, requiredRoles, children, fallback }: RoleGuardProps) {
  // TODO: Implement actual role fetching hook
  // const { role, isLoading } = useStoreMemberRole(storeId);
  
  // For now, allow all members (bypass)
  const role: StoreRole = StoreRole.OWNER;
  const isLoading = false;
  
  if (isLoading) {
    // You could return a smaller inline loader here instead of FullPageLoader
    // depending on where this guard is used in the component tree
    return <div>Loading role access...</div>;
  }

  const hasAccess = requiredRoles.includes(role);

  if (!hasAccess) {
    // Render fallback (like a 403 Access Denied component) or redirect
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
