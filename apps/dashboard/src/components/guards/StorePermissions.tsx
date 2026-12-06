"use client";

import { useMemo, type PropsWithChildren } from "react";
import { useParams } from "next/navigation";
import { createPermissions, PermissionsProvider, type Permissions } from "@/hooks/use-permissions";
import { useStoreMemberRole } from "@/hooks/use-team";

/** What a member may do in a store, from the API's answer. For anything outside the store layout, like the upgrade dialog. */
export function useMemberPermissions(storePublicId: string): Permissions {
  const { data, isPending } = useStoreMemberRole(storePublicId);
  return useMemo(
    () =>
      createPermissions(data?.permissions, {
        status: data?.permissions ? "ready" : isPending ? "loading" : "none",
        isOwner: data?.isOwner ?? false,
        manageableRoles: data?.manageableRoles ?? [],
      }),
    [data, isPending],
  );
}

/** Gives every page and sidebar item of the store the member's permissions: `useCan` and <Access> read them. */
export function StorePermissions({ children }: PropsWithChildren) {
  const { storeId } = useParams<{ storeId: string }>();
  return <PermissionsProvider value={useMemberPermissions(storeId)}>{children}</PermissionsProvider>;
}
