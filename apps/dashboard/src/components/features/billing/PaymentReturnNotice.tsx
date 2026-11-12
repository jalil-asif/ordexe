"use client";

import { useEffect } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { CheckCircle2, Loader2, XCircle } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@ordexe/ui/components/alert";
import { Button } from "@ordexe/ui/components/button";
import { usePayment, useRefreshBilling } from "@/hooks/use-billing";
import type { InvoiceStatus } from "@/types/billing";

/** A paid payment that didn't pay its invoice, by what the invoice is now. */
const TO_WALLET: Record<InvoiceStatus, string> = {
  open: "It's added to your wallet. Your invoice is still open: pay the rest, and the wallet goes first.",
  paid: "This invoice was already paid, so the amount is now wallet credit. It pays your next invoices.",
  void: "That invoice was replaced or has lapsed, so the amount is now wallet credit. It pays your next invoices.",
};

/** A failed, cancelled or expired payment, by what the invoice is now. */
const NOT_PAID: Record<InvoiceStatus, string> = {
  open: "Nothing was charged. Your invoice is still open: you can pay it again.",
  paid: "Nothing was charged. This invoice is already paid.",
  void: "Nothing was charged. That invoice was replaced or has lapsed: choose a plan below to start again.",
};

/**
 * After EPS sends the payer back (`?payment=…`): confirms the payment, asking
 * again while EPS still says pending, then shows the result.
 */
export function PaymentReturnNotice({ storePublicId }: { storePublicId: string }) {
  const params = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const paymentId = params.get("payment");
  const { data: payment, isError } = usePayment(storePublicId, paymentId);
  const refresh = useRefreshBilling(storePublicId);

  // The plan, wallet and invoices change once the payment counts.
  useEffect(() => {
    if (payment?.status !== "paid") return;
    void refresh();
  }, [payment?.status, refresh]);

  if (!paymentId) return null;
  const dismiss = () => router.replace(pathname);

  // Not this store's payment, or the API is down: no answer is coming.
  if (!payment && isError) {
    return (
      <Alert variant="destructive">
        <XCircle />
        <AlertTitle>We couldn&apos;t check this payment</AlertTitle>
        <AlertDescription>
          <p>
            If you paid, we still confirm it with EPS on our side and email
            you a receipt. Your plan below shows what has counted so far.
          </p>
          <Button size="sm" variant="outline" className="mt-3" onClick={dismiss}>
            Dismiss
          </Button>
        </AlertDescription>
      </Alert>
    );
  }

  if (!payment || payment.status === "pending") {
    return (
      <Alert>
        <Loader2 className="animate-spin" />
        <AlertTitle>Confirming your payment...</AlertTitle>
        <AlertDescription>
          This usually takes a few seconds. You can leave this page: we
          confirm it with EPS on our side and email you a receipt.
        </AlertDescription>
      </Alert>
    );
  }

  if (payment.status === "paid") {
    const toWallet = !payment.appliedToInvoice;
    return (
      <Alert>
        <CheckCircle2 className="text-green-600" />
        <AlertTitle>
          {toWallet ? "Payment received and added to your wallet" : "Payment received"}
        </AlertTitle>
        <AlertDescription>
          <p>
            {toWallet
              ? TO_WALLET[payment.invoiceStatus]
              : "Thanks! Your plan is updated and the receipt is on its way to your billing email."}
          </p>
          <Button size="sm" variant="outline" className="mt-3" onClick={dismiss}>
            Done
          </Button>
        </AlertDescription>
      </Alert>
    );
  }

  return (
    <Alert variant="destructive">
      <XCircle />
      <AlertTitle>The payment didn&apos;t go through</AlertTitle>
      <AlertDescription>
        <p>{NOT_PAID[payment.invoiceStatus]}</p>
        <Button size="sm" variant="outline" className="mt-3" onClick={dismiss}>
          OK
        </Button>
      </AlertDescription>
    </Alert>
  );
}
