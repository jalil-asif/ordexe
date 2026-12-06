"use client";

import type { PropsWithChildren } from "react";
import { EyeIcon } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@ordexe/ui/components/alert";
import { EditContext, useCan, usePermissions } from "@/hooks/use-permissions";
import type { Permission } from "@/lib/permissions";

interface AccessProps extends PropsWithChildren {
  /** Needed to see this at all. Without it: Access Denied. */
  read: Permission;
  /**
   * Needed to change it. Without it: a view-only page, every field and button disabled and every
   * <Can> hidden. Left out, it is `read`: there is no view-only mode.
   */
  edit?: Permission;
}

/**
 * What a page, or a form inside one, lets this member do: nothing (Access Denied), look (view
 * only), or change. Put it in the route's page.tsx or layout.tsx, around the view, never inside
 * the view: then the view's data hooks do not run for a member who may not open the page.
 * Wrap the part that is edited, not a whole page with a search and a list.
 */
export function Access({ read, edit = read, children }: AccessProps) {
  const permissions = usePermissions();
  if (permissions.status === "loading") {
    return <div className="p-12 text-center text-sm font-medium text-muted-foreground animate-pulse">Loading...</div>;
  }
  if (!permissions.can(read)) {
    return (
      <div className="flex flex-col items-center justify-center p-12 text-center">
        <h2 className="text-2xl font-semibold mb-2">Access Denied</h2>
        <p className="text-muted-foreground">You do not have the required permissions to view this page.</p>
      </div>
    );
  }

  const canEdit = permissions.can(edit);
  return (
    <EditContext.Provider value={canEdit}>
      {canEdit ? (
        children
      ) : (
        <>
          <Alert>
            <EyeIcon className="h-4 w-4" />
            <AlertTitle>View only</AlertTitle>
            <AlertDescription>
              You can look at this but not change it. Ask the store owner if something needs changing.
            </AlertDescription>
          </Alert>
          {/* Every field, switch and button inside is disabled, so nothing can be changed or saved. */}
          <fieldset disabled className="m-0 min-w-0 border-0 p-0">
            {children}
          </fieldset>
        </>
      )}
    </EditContext.Provider>
  );
}

/**
 * Shows its children only to a member who may do `permission`; with none given, to one who may
 * change the <Access> page or form around it. For the buttons that add, delete, reorder or reset.
 */
export function Can({ permission, children }: PropsWithChildren<{ permission?: Permission }>) {
  return useCan(permission) ? <>{children}</> : null;
}
