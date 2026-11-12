"use client";

import { useState } from "react";
import Link from "next/link";
import moment from "moment";
import { toast } from "sonner";
import { AlertTriangle, CalendarClock } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@ordexe/ui/components/alert";
import { Button } from "@ordexe/ui/components/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@ordexe/ui/components/dialog";
import { Input } from "@ordexe/ui/components/input";
import { Label } from "@ordexe/ui/components/label";
import { Skeleton } from "@ordexe/ui/components/skeleton";
import { useStoreDeletion, useStoreDeletionActions } from "@/hooks/use-stores";
import { toastMutationError } from "@/lib/mutation-errors";
import { formatMoney } from "@ordexe/shared/lib/format";
import type { Store } from "@ordexe/shared/types/store";

const date = (value: string) => moment(value).format("D MMM YYYY");

interface DeleteStoreSectionProps {
  store: Store;
  isOwner: boolean;
}

/**
 * Deleting is scheduled, never instant: 3 days after the paid plan ends, or
 * 3 days from now on Basic. The owner can undo it until then.
 */
export function DeleteStoreSection({ store, isOwner }: DeleteStoreSectionProps) {
  const [open, setOpen] = useState(false);
  const { undo } = useStoreDeletionActions(store.publicId);

  if (!isOwner) {
    return (
      <p className="text-sm text-muted-foreground">
        Only the store owner can delete this store.
      </p>
    );
  }

  if (store.deleteAt) {
    return (
      <Alert variant="destructive">
        <CalendarClock />
        <AlertTitle>Scheduled for deletion on {date(store.deleteAt)}</AlertTitle>
        <AlertDescription>
          <p>Undo it any time before then; renewals and plan changes resume.</p>
          {/* Inside the settings form: a submit button would save it too. */}
          <Button
            type="button"
            size="sm"
            variant="outline"
            className="mt-3"
            disabled={undo.isPending}
            onClick={() =>
              undo.mutate(undefined, {
                onSuccess: () => toast.success("Deletion cancelled. Renewals are back on."),
                onError: toastMutationError,
              })
            }
          >
            Undo deletion
          </Button>
        </AlertDescription>
      </Alert>
    );
  }

  return (
    <div className="space-y-3">
      <div>
        <h4 className="text-base font-medium text-foreground">Delete store</h4>
        <p className="text-xs text-muted-foreground">
          Permanently deletes the store and everything in it, a few days from now.
        </p>
      </div>
      <Button type="button" variant="destructive" onClick={() => setOpen(true)} className="w-full">
        Delete store...
      </Button>
      <ScheduleDialog store={store} open={open} onClose={() => setOpen(false)} />
    </div>
  );
}

function ScheduleDialog({ store, open, onClose }: { store: Store; open: boolean; onClose: () => void }) {
  const [confirmText, setConfirmText] = useState("");
  const { data: deletion, isLoading } = useStoreDeletion(store.publicId, open);
  const { schedule } = useStoreDeletionActions(store.publicId);

  const close = () => {
    if (schedule.isPending) return;
    setConfirmText("");
    onClose();
  };

  const confirm = () =>
    schedule.mutate(undefined, {
      onSuccess: () => {
        toast.success(`${store.name} will be deleted on ${date(deletion!.deleteAt)}`);
        close();
      },
      onError: toastMutationError,
    });

  return (
    <Dialog open={open} onOpenChange={(next) => !next && close()}>
      <DialogContent className="sm:max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Delete {store.name}?</DialogTitle>
          <DialogDescription>This can&apos;t be undone once it happens.</DialogDescription>
        </DialogHeader>

        {isLoading && <Skeleton className="h-40 rounded-xl" />}
        {deletion && (
          <div className="space-y-4 text-sm">
            <Alert variant="destructive">
              <AlertTriangle />
              <AlertTitle>Deleted on or after {date(deletion.deleteAt)}</AlertTitle>
              <AlertDescription>
                Products, orders, customers, images, invoices and payment
                history are all deleted permanently. They can&apos;t be recovered.
              </AlertDescription>
            </Alert>
            {deletion.planEndsAt && (
              <p>
                Your store is kept until your plan ends on {date(deletion.planEndsAt)}, then 3
                more days. To delete sooner, move to Basic first (Billing → Change plan); the
                credit it gives is lost with the store.
              </p>
            )}
            {deletion.walletBalance > 0 && (
              <p className="font-medium text-destructive">
                Your wallet credit of {formatMoney(deletion.walletBalance)} will be lost permanently.
              </p>
            )}
            <p>
              <Link
                href={`/admin/stores/${store.publicId}/settings/billing`}
                className="underline"
              >
                Download your invoices
              </Link>{" "}
              first if you need them. Until the date the store works as usual and you can undo this;
              its plan can&apos;t change meanwhile.
            </p>
            <div className="space-y-1.5">
              <Label htmlFor="confirm-delete" className="text-xs font-normal text-muted-foreground">
                Type <span className="font-mono font-semibold text-foreground">{store.slug}</span> to
                confirm
              </Label>
              <Input
                id="confirm-delete"
                value={confirmText}
                onChange={(e) => setConfirmText(e.target.value)}
                disabled={schedule.isPending}
              />
            </div>
          </div>
        )}

        <DialogFooter>
          <Button variant="outline" onClick={close} disabled={schedule.isPending}>
            Keep store
          </Button>
          <Button
            variant="destructive"
            onClick={confirm}
            disabled={!deletion || confirmText !== store.slug || schedule.isPending}
          >
            {schedule.isPending ? "Scheduling..." : "Schedule deletion"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
