"use client";

import { useState } from "react";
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
import { useBillingDetails, usePayInvoice } from "@/hooks/use-billing";
import { toastMutationError } from "@/lib/mutation-errors";
import { formatMoney } from "@ordexe/shared/lib/format";
import type { Invoice } from "@/types/billing";
import { AmountSummary } from "./AmountSummary";
import { BillingDetailsForm } from "./BillingDetailsForm";
import { EpsNote } from "./EpsNote";
import { TermsCheckbox } from "./TermsCheckbox";

interface PayInvoiceDialogProps {
  storePublicId: string;
  invoice: Invoice | null;
  onClose: () => void;
}

/** Pays an open invoice on EPS's page, or from the wallet if credit came in since. */
export function PayInvoiceDialog({ storePublicId, invoice, onClose }: PayInvoiceDialogProps) {
  const [accepted, setAccepted] = useState(false);
  const details = useBillingDetails(storePublicId);
  const pay = usePayInvoice(storePublicId);

  const close = () => {
    if (pay.isPending) return;
    setAccepted(false);
    pay.reset();
    onClose();
  };

  const confirm = () => {
    if (!invoice) return;
    pay.mutate(invoice.publicId, {
      onSuccess: (result) => {
        if (result.status !== "paid") return;
        toast.success(`${invoice.number} is paid from your wallet`);
        close();
      },
      onError: toastMutationError,
    });
  };

  // Until the details have loaded, assume the form is needed: Pay waits.
  const needsDetails = details.data?.saved !== true;
  // The browser is on its way to EPS's page.
  const redirecting = pay.data?.status === "redirect";

  return (
    <Dialog open={invoice !== null} onOpenChange={(open) => !open && close()}>
      <DialogContent className="sm:max-w-lg max-h-[90vh] overflow-y-auto">
        {invoice && (
          <>
            <DialogHeader>
              <DialogTitle>Pay {invoice.number}</DialogTitle>
              <DialogDescription>
                {invoice.planName} ({invoice.billingCycle}). The amount may be
                lower than first shown if wallet credit came in since.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-5">
              <AmountSummary {...invoice} />
              {needsDetails ? (
                <div className="space-y-3">
                  <p className="text-sm font-medium">First, who is paying?</p>
                  <BillingDetailsForm storePublicId={storePublicId} submitLabel="Save and continue" />
                </div>
              ) : (
                <>
                  <TermsCheckbox checked={accepted} onChange={setAccepted} />
                  <EpsNote />
                </>
              )}
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={close} disabled={pay.isPending}>
                Cancel
              </Button>
              <Button
                onClick={confirm}
                disabled={needsDetails || !accepted || pay.isPending || redirecting}
              >
                {pay.isPending || redirecting
                  ? "Opening EPS..."
                  : `Pay ${formatMoney(invoice.amountDue)}`}
              </Button>
            </DialogFooter>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
