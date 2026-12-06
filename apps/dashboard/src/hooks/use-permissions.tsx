"use client";

import { createContext, useContext } from "react";
import type { Permission } from "@/lib/permissions";
import type { StoreRole } from "@/types/team";

/** What the signed-in member may do in the store being looked at, as the API says. */
export interface Permissions {
  /** "loading" until the API has answered; "none" when it failed or sent no list: then nothing is allowed. */
  status: "loading" | "ready" | "none";
  /** Who made the store: for the few rules about being the owner (deleting the store), not about a permission. */
  isOwner: boolean;
  can: (permission: Permission) => boolean;
  /** The roles this member may invite, change or remove. */
  manageableRoles: StoreRole[];
}

/** Permissions from a plain list: what the store layout builds from the API's answer, and what a test gives a page. */
export function createPermissions(
  granted: readonly Permission[] = [],
  rest: Partial<Omit<Permissions, "can">> = {},
): Permissions {
  const set = new Set(granted);
  return { status: "ready", isOwner: false, manageableRoles: [], ...rest, can: (permission) => set.has(permission) };
}

const PermissionsContext = createContext<Permissions | null>(null);
export const PermissionsProvider = PermissionsContext.Provider;

/** Whether the page or form around this may be changed: set by <Access>. */
export const EditContext = createContext(false);

export function usePermissions(): Permissions {
  const permissions = useContext(PermissionsContext);
  if (!permissions) {
    throw new Error("usePermissions must be used inside <StorePermissions> (rendered by the store layout)");
  }
  return permissions;
}

/**
 * The one question the dashboard asks about what a member may do.
 * `useCan(Permission.PRODUCTS_DELETE)`: may they do that.
 * `useCan()`: may they change the page or form around this (see <Access>).
 */
export function useCan(permission?: Permission): boolean {
  const permissions = usePermissions();
  const pageCanEdit = useContext(EditContext);
  return permission ? permissions.can(permission) : pageCanEdit;
}
