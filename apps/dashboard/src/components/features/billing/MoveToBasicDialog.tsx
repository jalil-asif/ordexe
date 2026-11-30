"use client";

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
  open: boolean;
  onClose: () => void;
}

/** Choosing Basic: a plan change, so it happens now, with credit for the unused months. */
export function MoveToBasicDialog({ storePublicId, planName, open, onClose }: MoveToBasicDialogProps) {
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
          <DialogDescription>
            {planName} ends right away and your store moves to the free Basic plan.
          </DialogDescription>
        </DialogHeader>

        {preview.isFetching && <Skeleton className="h-16 rounded-xl" />}
        {preview.isError && (
          <Alert variant="destructive">
            <AlertDescription>{preview.error.message}</AlertDescription>
          </Alert>
        )}
        {ready && (
          <div className="space-y-2 text-sm">
            <p>
              {ready.credit > 0
                ? `${formatMoney(ready.credit)} for the unused months goes to your wallet. It pays future invoices and can't be withdrawn as cash.`
                : "No credit is due: the current month counts as used."}
            </p>
            <DowngradeChanges
              storePublicId={storePublicId}
              pauses={ready.pauses}
              when="right away"
              className="text-destructive"
            />
            <p className="text-muted-foreground">
              To keep {planName} until the end of what you paid for instead, use
              &quot;Cancel plan&quot; above.
            </p>
          </div>
        )}

        <DialogFooter>
          <Button variant="outline" onClick={onClose} disabled={move.isPending}>
            Keep {planName}
          </Button>
          <Button variant="destructive" onClick={confirm} disabled={!ready || move.isPending}>
            {move.isPending ? "Moving..." : "Move to Basic now"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
