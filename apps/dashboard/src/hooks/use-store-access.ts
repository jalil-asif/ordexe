import { useStoreMemberRole } from "@/hooks/use-team";
import { isAdminMember, STORE_ROLE } from "@/types/team";

export interface StoreAccess {
  /** False until the membership has loaded. */
  isReady: boolean;
  isOwner: boolean;
  /** Owner or admin. */
  isAdmin: boolean;
  /** Permanently delete products, categories, orders, customers, discounts, delivery options. */
  canDelete: boolean;
  /** Customer records and their personal data. */
  canViewCustomers: boolean;
  /** The team's members; the invitations are for owner and admins only. */
  canViewTeam: boolean;
  /** Change the website (sections, menu, checkout fields, appearance); everyone else may only look. */
  canEditWebsite: boolean;
}

/**
 * What the current user may do in a store, for showing or hiding UI.
 * Mirrors `ordexe-api/src/common/rbac/role-permissions.ts`; the API is the
 * real enforcer, so keep the two in sync.
 */
export function useStoreAccess(storePublicId: string | undefined): StoreAccess {
  const { data } = useStoreMemberRole(storePublicId ?? "");
  const isOwner = data?.isOwner ?? false;
  const isAdmin = isAdminMember(data);
  const isStaff = data?.role === STORE_ROLE.STAFF;

  return {
    isReady: Boolean(data),
    isOwner,
    isAdmin,
    canDelete: isAdmin,
    canViewCustomers: isAdmin || isStaff,
    canViewTeam: isAdmin || isStaff,
    canEditWebsite: isAdmin,
  };
}
