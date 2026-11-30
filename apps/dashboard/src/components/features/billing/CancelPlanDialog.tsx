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
}

/** Stops renewals: the plan runs to the end of what was paid, then Basic. */
export function CancelPlanDialog({ storePublicId, planName, open, onClose }: CancelPlanDialogProps) {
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
            It won&apos;t renew, and your store moves to the free Basic plan when it ends.
          </DialogDescription>
        </DialogHeader>

        {preview.isFetching && <Skeleton className="h-20 rounded-xl" />}
        {preview.isError && (
          <Alert variant="destructive">
            <AlertDescription>{preview.error.message}</AlertDescription>
          </Alert>
        )}
        {ready && (
          <div className="space-y-2 text-sm">
            <p>
              You keep {planName} until{" "}
              <strong>{moment(ready.endsAt).format("D MMM YYYY, h:mm A")}</strong>,
              the end of what you paid for. Nothing is credited back.
            </p>
            <DowngradeChanges
              storePublicId={storePublicId}
              pauses={ready.pauses}
              when="then"
              className="text-destructive"
            />
            <p className="text-muted-foreground">
              Until then you can undo this with &quot;Keep my plan&quot;. To
              switch to Basic now and get your unused months back as wallet
              credit, choose Basic under Change plan instead.
            </p>
          </div>
        )}

        <DialogFooter>
          <Button variant="outline" onClick={onClose} disabled={cancel.isPending}>
            Keep {planName}
          </Button>
          <Button
            variant="destructive"
            onClick={confirm}
            disabled={!ready || cancel.isPending}
          >
            {cancel.isPending ? "Cancelling..." : "Cancel plan"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
