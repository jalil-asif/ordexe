"use client";

import moment from "moment";
import { toast } from "sonner";
import { Alert, AlertDescription } from "@ordexe/ui/components/alert";
import { Button } from "@ordexe/ui/components/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@ordexe/ui/components/dialog";
import { Skeleton } from "@ordexe/ui/components/skeleton";
import { useMoveToBasic, useMoveToBasicPreview } from "@/hooks/use-billing";
import { toastMutationError } from "@/lib/mutation-errors";
import { DowngradeChanges } from "./DowngradeChanges";
import { formatMoney } from "@ordexe/shared/lib/format";

interface MoveToBasicDialogProps {
  storePublicId: string;
  planName: string;
  /** When the paid time ends: what "Cancel plan" would keep the plan until. */
  endsAt: string;
  open: boolean;
  onClose: () => void;
  /** Given when the plan can also just be cancelled, to run to `endsAt`. */
  onCancelInstead?: () => void;
}

/** Choosing Basic: a plan change, so it happens now, with credit for the unused months. */
export function MoveToBasicDialog({
  storePublicId,
  planName,
  endsAt,
  open,
  onClose,
  onCancelInstead,
}: MoveToBasicDialogProps) {
  const preview = useMoveToBasicPreview(storePublicId, open);
  const move = useMoveToBasic(storePublicId);
  // Asked again on every open: until then the last answer may be out of date.
  const ready = preview.data && !preview.isFetching && !preview.isError ? preview.data : null;

  const confirm = () =>
    move.mutate(undefined, {
      onSuccess: () => {
        toast.success("Your store is on Basic now");
        onClose();
      },
      onError: toastMutationError,
    });

  return (
    <Dialog open={open} onOpenChange={(next) => !next && !move.isPending && onClose()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Move to Basic now?</DialogTitle>
          <DialogDescription>{planName} ends now and your store moves to the free plan.</DialogDescription>
        </DialogHeader>

        {preview.isFetching && (
          <div className="space-y-4">
            <Skeleton className="h-16 rounded-2xl" />
            <Skeleton className="h-24 rounded-2xl" />
          </div>
        )}
        {preview.isError && (
          <Alert variant="destructive">
            <AlertDescription>{preview.error.message}</AlertDescription>
          </Alert>
        )}
        {ready && (
          <div className="space-y-5">
            <div className="rounded-2xl bg-muted/50 p-4 text-sm">
              {ready.credit > 0 ? (
                <>
                  <div className="flex items-baseline justify-between gap-3">
                    <p className="font-medium text-foreground">Wallet credit</p>
                    <p className="text-base font-semibold tabular-nums text-foreground">
                      {formatMoney(ready.credit)}
                    </p>
                  </div>
                  <p className="mt-1 text-xs text-muted-foreground">
                    For the unused part of {planName}. It pays future invoices and can&apos;t be withdrawn as cash.
                  </p>
                </>
              ) : (
                <p className="text-muted-foreground">No credit is due: the current month counts as used.</p>
              )}
            </div>

            <DowngradeChanges storePublicId={storePublicId} pauses={ready.pauses} />

            {onCancelInstead && (
              <p className="text-sm text-muted-foreground">
                Rather keep {planName} until {moment(endsAt).format("D MMM")}?{" "}
                <Button variant="link" className="h-auto p-0 text-sm" onClick={onCancelInstead} disabled={move.isPending}>
                  Cancel plan
                </Button>
              </p>
            )}
          </div>
        )}

        <DialogFooter>
          <Button variant="outline" onClick={onClose} disabled={move.isPending}>
            Keep {planName}
          </Button>
          <Button variant="secondary" onClick={confirm} disabled={!ready || move.isPending}>
            {move.isPending ? "Moving..." : "Move to Basic"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
