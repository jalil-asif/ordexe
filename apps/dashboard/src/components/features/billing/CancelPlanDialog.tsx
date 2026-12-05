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
import { useCancellation, useCancelPlan } from "@/hooks/use-billing";
import { toastMutationError } from "@/lib/mutation-errors";
import { DowngradeChanges } from "./DowngradeChanges";

interface CancelPlanDialogProps {
  storePublicId: string;
  planName: string;
  open: boolean;
  onClose: () => void;
  /** Given when the plan can also be left now, with credit for the unused months. */
  onMoveNow?: () => void;
}

/** Stops renewals: the plan runs to the end of what was paid, then Basic. */
export function CancelPlanDialog({ storePublicId, planName, open, onClose, onMoveNow }: CancelPlanDialogProps) {
  const preview = useCancellation(storePublicId, open);
  const cancel = useCancelPlan(storePublicId);
  // Asked again on every open: until then the last answer may be out of date.
  const ready = preview.data && !preview.isFetching && !preview.isError ? preview.data : null;

  const confirm = () =>
    cancel.mutate(undefined, {
      onSuccess: () => {
        toast.success(`${planName} will end on ${moment(ready?.endsAt).format("D MMM YYYY")}`);
        onClose();
      },
      onError: toastMutationError,
    });

  return (
    <Dialog open={open} onOpenChange={(next) => !next && !cancel.isPending && onClose()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Cancel {planName}?</DialogTitle>
          <DialogDescription>
            It won&apos;t renew, and your store moves to the free plan when it ends.
          </DialogDescription>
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
              <div className="flex flex-wrap items-baseline justify-between gap-x-3">
                <p className="font-medium text-foreground">{planName} runs until</p>
                <p className="font-semibold tabular-nums text-foreground">
                  {moment(ready.endsAt).format("D MMM YYYY, h:mm A")}
                </p>
              </div>
              <p className="mt-1 text-xs text-muted-foreground">
                The end of what you paid for. Nothing is credited back, and you can undo this until then with
                &quot;Keep my plan&quot;.
              </p>
            </div>

            <DowngradeChanges storePublicId={storePublicId} pauses={ready.pauses} />

            {onMoveNow && (
              <p className="text-sm text-muted-foreground">
                Want the unused time back as credit now?{" "}
                <Button variant="link" className="h-auto p-0 text-sm" onClick={onMoveNow} disabled={cancel.isPending}>
                  Move to Basic now
                </Button>
              </p>
            )}
          </div>
        )}

        <DialogFooter>
          <Button variant="outline" onClick={onClose} disabled={cancel.isPending}>
            Keep {planName}
          </Button>
          <Button variant="secondary" onClick={confirm} disabled={!ready || cancel.isPending}>
            {cancel.isPending ? "Cancelling..." : "Cancel plan"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
