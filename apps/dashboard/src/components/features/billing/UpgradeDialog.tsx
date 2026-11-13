"use client";

import Link from "next/link";
import { Lock } from "lucide-react";
import { Button } from "@ordexe/ui/components/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@ordexe/ui/components/dialog";
import { useStoreMemberRole } from "@/hooks/use-team";
import { useUpgradeDialogStore } from "@/store/use-upgrade-dialog-store";
import { STORE_ROLE } from "@/types/team";

/** Mounted once; shows what the plan doesn't allow and where to upgrade it. */
export function UpgradeDialog() {
  const { request, close } = useUpgradeDialogStore();
  const { data: membership } = useStoreMemberRole(request?.storePublicId ?? "");
  // Only the owner and admins can open billing.
  const canSeePlans = Boolean(
    membership && (membership.isOwner || membership.role === STORE_ROLE.ADMIN),
  );

  return (
    <Dialog open={request !== null} onOpenChange={(open) => !open && close()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <div className="mb-2 flex size-10 items-center justify-center rounded-full bg-muted">
            <Lock className="size-5 text-muted-foreground" />
          </div>
          <DialogTitle>{request?.title}</DialogTitle>
          <DialogDescription>{request?.message}</DialogDescription>
        </DialogHeader>
        {!canSeePlans && (
          <p className="text-sm text-muted-foreground">Ask the store owner to upgrade the plan.</p>
        )}
        <DialogFooter>
          <Button variant="outline" onClick={close}>
            Not now
          </Button>
          {canSeePlans && request?.storePublicId && (
            <Button asChild onClick={close}>
              <Link href={`/admin/stores/${request.storePublicId}/settings/billing`}>See plans</Link>
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
