"use client";

import { useState, type ReactNode } from "react";
import { format } from "date-fns";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@ordexe/ui/components/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@ordexe/ui/components/dialog";
import { Label } from "@ordexe/ui/components/label";
import { Textarea } from "@ordexe/ui/components/textarea";
import {
  useApprovePaymentRequest,
  useRejectPaymentRequest,
} from "@/hooks/use-platform-payments";
import { formatApiErrorDetails } from "@ordexe/shared/lib/https";
import { formatAmount, formatBillingCycle } from "@/lib/subscription";
import type { PlatformPaymentRequest } from "@/types/billing";

export type ReviewAction = "approve" | "reject";

const MIN_REASON_LENGTH = 3;

interface ReviewPaymentRequestDialogProps {
  request: PlatformPaymentRequest | null;
  action: ReviewAction | null;
  onOpenChange: (open: boolean) => void;
}

export function ReviewPaymentRequestDialog({
  request,
  action,
  onOpenChange,
}: ReviewPaymentRequestDialogProps) {
  const open = Boolean(request && action);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        {request && action && (
          // Keyed so the note resets for each review.
          <ReviewForm
            key={`${request.id}-${action}`}
            request={request}
            action={action}
            onDone={() => onOpenChange(false)}
          />
        )}
      </DialogContent>
    </Dialog>
  );
}

function ReviewForm({
  request,
  action,
  onDone,
}: {
  request: PlatformPaymentRequest;
  action: ReviewAction;
  onDone: () => void;
}) {
  const [note, setNote] = useState("");
  const approve = useApprovePaymentRequest();
  const reject = useRejectPaymentRequest();
  const isApprove = action === "approve";
  const isPending = approve.isPending || reject.isPending;
  const reasonTooShort = !isApprove && note.trim().length < MIN_REASON_LENGTH;

  const current = request.currentSubscription;
  const rows: [string, ReactNode][] = [
    ["Store", `${request.store.name} (/${request.store.slug})`],
    ["Submitted by", `${request.requestedBy.name} · ${request.requestedBy.email}`],
    ["Plan", `${request.plan.name} · ${formatBillingCycle(request.price.billingCycle)}`],
    ["Amount", <strong key="amount">{formatAmount(request.amount)}</strong>],
    ["Method", request.channel.label],
    ["Transaction ID", <span key="trx" className="font-mono">{request.trxId}</span>],
    ["Sent from", request.senderPhone],
    [
      "Current plan",
      current
        ? `${current.planName}${current.planKey !== "basic" ? ` until ${format(new Date(current.cycleEndsAt), "dd MMM yyyy")}` : ""}`
        : "—",
    ],
  ];

  const handleConfirm = () => {
    const onError = (error: Error) =>
      toast.error(error.message || "Could not complete the review", {
        description: formatApiErrorDetails(error),
      });

    if (isApprove) {
      approve.mutate(
        { request, note: note.trim() || undefined },
        {
          onSuccess: () => {
            toast.success(`${request.plan.name} activated for ${request.store.name}`);
            onDone();
          },
          onError,
        },
      );
    } else {
      reject.mutate(
        { request, reason: note.trim() },
        {
          onSuccess: () => {
            toast.success("Payment rejected");
            onDone();
          },
          onError,
        },
      );
    }
  };

  return (
    <>
      <DialogHeader>
        <DialogTitle>{isApprove ? "Approve payment" : "Reject payment"}</DialogTitle>
        <DialogDescription>
          {isApprove
            ? "Confirm you found this transaction for the exact amount. The plan activates immediately."
            : "The merchant will see your reason and can submit a corrected payment."}
        </DialogDescription>
      </DialogHeader>

      <dl className="divide-y divide-border rounded-xl border border-border text-sm">
        {rows.map(([label, value]) => (
          <div key={label} className="flex items-start justify-between gap-4 px-4 py-2">
            <dt className="text-muted-foreground shrink-0">{label}</dt>
            <dd className="text-right break-all">{value}</dd>
          </div>
        ))}
        {request.note && (
          <div className="px-4 py-2">
            <dt className="text-muted-foreground">Merchant note</dt>
            <dd className="mt-1">{request.note}</dd>
          </div>
        )}
      </dl>

      <div className="space-y-2">
        <Label htmlFor="review-note">
          {isApprove ? "Internal note (optional)" : "Reason shown to the merchant"}
        </Label>
        <Textarea
          id="review-note"
          rows={3}
          maxLength={500}
          value={note}
          onChange={(event) => setNote(event.target.value)}
          placeholder={
            isApprove
              ? "e.g. Verified in bKash merchant app"
              : "e.g. We couldn't find this transaction ID. Please check the SMS and resubmit."
          }
        />
      </div>

      <DialogFooter>
        <Button type="button" variant="outline" onClick={onDone} disabled={isPending}>
          Cancel
        </Button>
        <Button
          type="button"
          variant={isApprove ? "default" : "destructive"}
          onClick={handleConfirm}
          disabled={isPending || reasonTooShort}
        >
          {isPending && <Loader2 className="animate-spin" />}
          {isApprove ? "Approve & activate" : "Reject payment"}
        </Button>
      </DialogFooter>
    </>
  );
}
