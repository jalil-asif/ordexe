"use client";

import { useState } from "react";
import { useSearchParams } from "next/navigation";
import { CheckCircle2, Loader2, Printer, XCircle } from "lucide-react";
import { toast } from "sonner";
import { Alert, AlertDescription, AlertTitle } from "@ordexe/ui/components/alert";
import { Button } from "@ordexe/ui/components/button";
import { Skeleton } from "@ordexe/ui/components/skeleton";
import { useInvoiceByLink, usePayInvoiceByLink } from "@/hooks/use-billing";
import { toastMutationError } from "@/lib/mutation-errors";
import { formatMoney } from "@ordexe/shared/lib/format";
import { EpsNote } from "./EpsNote";
import { InvoiceDocument } from "./InvoiceDocument";
import { TermsCheckbox } from "./TermsCheckbox";
import type { InvoiceStatus } from "@/types/billing";

/** A paid payment that didn't pay the invoice, by what the invoice is now. */
const TO_WALLET: Record<InvoiceStatus, string> = {
  open: "It's added to the store's wallet. This invoice is still open: pay the rest below, and the wallet goes first.",
  paid: "This invoice was already paid, so the amount is now wallet credit for the store's next invoices.",
  void: "This invoice was replaced or has lapsed, so the amount is now wallet credit for the store's next invoices.",
};

/** A failed, cancelled or expired payment, by what the invoice is now. */
const NOT_PAID: Record<InvoiceStatus, string> = {
  open: "Nothing was charged. You can try again below.",
  paid: "Nothing was charged. This invoice is already paid.",
  void: "Nothing was charged. This invoice was replaced or has lapsed; choose a plan again from the store's billing page.",
};

/**
 * An invoice opened from its emailed pay link: no sign-in, the link's token
 * is the key. EPS sends the payer back here with `?payment=…`.
 */
export function PublicInvoiceView({ invoicePublicId }: { invoicePublicId: string }) {
  const params = useSearchParams();
  const token = params.get("token") ?? "";
  const returned = params.get("payment");
  const [accepted, setAccepted] = useState(false);
  const { data: invoice, isLoading, isError } = useInvoiceByLink(invoicePublicId, token, returned);
  const pay = usePayInvoiceByLink(invoicePublicId, token);

  const payment = invoice?.payments.find((p) => p.publicId === returned);
  // Paid, but its money went to the wallet instead of the invoice.
  const toWallet = payment?.status === "paid" && !payment.appliedToInvoice;
  // The browser is on its way to EPS's page.
  const redirecting = pay.data?.status === "redirect";

  return (
    <div className="max-w-3xl mx-auto space-y-4">
      <div className="flex justify-end print:hidden">
        <Button variant="outline" size="sm" className="gap-2" onClick={() => window.print()}>
          <Printer className="size-4" />
          Print
        </Button>
      </div>

      {payment?.status === "pending" && (
        <Alert>
          <Loader2 className="animate-spin" />
          <AlertTitle>Confirming your payment...</AlertTitle>
          <AlertDescription>This usually takes a few seconds.</AlertDescription>
        </Alert>
      )}
      {invoice && payment?.status === "paid" && (
        <Alert>
          <CheckCircle2 className="text-green-600" />
          <AlertTitle>
            {toWallet ? "Payment received and added to the store's wallet" : "Payment received"}
          </AlertTitle>
          <AlertDescription>
            {toWallet
              ? TO_WALLET[invoice.status]
              : "Thanks! A receipt is on its way to your billing email."}
          </AlertDescription>
        </Alert>
      )}
      {invoice && payment && ["failed", "cancelled", "expired"].includes(payment.status) && (
        <Alert variant="destructive">
          <XCircle />
          <AlertTitle>The payment didn&apos;t go through</AlertTitle>
          <AlertDescription>{NOT_PAID[invoice.status]}</AlertDescription>
        </Alert>
      )}

      {isLoading && <Skeleton className="h-150 rounded-2xl" />}
      {/* A failed poll keeps the invoice shown; only no invoice at all is an error. */}
      {!invoice && (isError || !token) && (
        <Alert variant="destructive">
          <AlertTitle>This link doesn&apos;t open an invoice</AlertTitle>
          <AlertDescription>
            Check that you used the whole link from the email, or open the
            invoice from your store&apos;s billing page.
          </AlertDescription>
        </Alert>
      )}

      {invoice && (
        <InvoiceDocument
          invoice={invoice}
          actions={
            invoice.status === "open" && (
              <div className="space-y-4 max-w-md">
                <TermsCheckbox checked={accepted} onChange={setAccepted} />
                <EpsNote />
                <Button
                  disabled={!accepted || pay.isPending || redirecting}
                  onClick={() =>
                    pay.mutate(undefined, {
                      onSuccess: (result) => {
                        if (result.status === "paid") toast.success("Paid from your wallet");
                      },
                      onError: toastMutationError,
                    })
                  }
                >
                  {pay.isPending || redirecting
                    ? "Opening EPS..."
                    : `Pay ${formatMoney(invoice.amountDue)}`}
                </Button>
              </div>
            )
          }
        />
      )}

      <picture className="block print:hidden">
        <source media="(min-width: 768px)" srcSet="/payments/eps-footer-desktop-light.png" />
        <img
          src="/payments/eps-footer-mobile-light.png"
          alt="Payments by EPS: Visa, Mastercard, American Express, bKash, Nagad, Rocket and more"
          className="w-full h-auto"
        />
      </picture>
    </div>
  );
}
