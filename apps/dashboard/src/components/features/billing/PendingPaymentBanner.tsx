"use client";

import { format } from "date-fns";
import { Clock, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Alert, AlertDescription, AlertTitle } from "@ordexe/ui/components/alert";
import { Button } from "@ordexe/ui/components/button";
import { useCancelPaymentRequest } from "@/hooks/use-billing";
import { formatAmount, formatBillingCycle } from "@/lib/subscription";
import type { PaymentRequest } from "@/types/billing";

interface PendingPaymentBannerProps {
  storeId: string;
  request: PaymentRequest;
}

export function PendingPaymentBanner({ storeId, request }: PendingPaymentBannerProps) {
  const cancelRequest = useCancelPaymentRequest(storeId);

  const handleCancel = () => {
    if (!confirm("Cancel this payment submission? You can submit it again later.")) {
      return;
    }
    cancelRequest.mutate(request.id, {
      onSuccess: () => toast.success("Payment submission canceled"),
      onError: (error) =>
        toast.error(error.message || "Could not cancel the submission"),
    });
  };

  return (
    <Alert className="border-yellow-500/30 bg-yellow-500/5">
      <Clock className="text-yellow-600" />
      <AlertTitle>Payment under review</AlertTitle>
      <AlertDescription className="space-y-3">
        <p>
          {request.plan.name} ({formatBillingCycle(request.price.billingCycle).toLowerCase()}) ·{" "}
          {formatAmount(request.amount)} via {request.channel.label} · TrxID{" "}
          <span className="font-mono">{request.trxId}</span> · submitted{" "}
          {format(new Date(request.createdAt), "dd MMM yyyy")}. We usually
          verify payments within 24 hours.
        </p>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={handleCancel}
          disabled={cancelRequest.isPending}
        >
          {cancelRequest.isPending && <Loader2 className="animate-spin" />}
          Cancel submission
        </Button>
      </AlertDescription>
    </Alert>
  );
}
