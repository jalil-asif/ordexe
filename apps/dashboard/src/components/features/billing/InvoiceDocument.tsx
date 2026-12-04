import type { ReactNode } from "react";
import Link from "next/link";
import moment from "moment";
import { Badge } from "@ordexe/ui/components/badge";
import { formatMoney } from "@ordexe/shared/lib/format";
import { BILLING_PERIODS } from "@/lib/subscription";
import { INVOICE_STATUS_COLORS, type InvoiceView } from "@/types/billing";
import { AmountSummary } from "./AmountSummary";

/** Also the invoice list's, so the list and the page agree. */
export const STATUS_LABELS = { open: "Unpaid", paid: "Paid", void: "Void" } as const;

interface InvoiceDocumentProps {
  invoice: InvoiceView;
  /** Pay button and the like; hidden when printed. */
  actions?: ReactNode;
}

const date = (value: string | null) => (value ? moment(value).format("D MMM YYYY") : "—");

/** An invoice as printed: Ordexe's standard layout, also the receipt once paid. */
export function InvoiceDocument({ invoice, actions }: InvoiceDocumentProps) {
  const paid = invoice.payments.filter((payment) => payment.status === "paid");
  const billTo = invoice.billTo;

  return (
    <article className="rounded-2xl border border-border bg-card p-6 sm:p-10 space-y-8 print:border-0 print:p-0">
      <header className="flex flex-col sm:flex-row sm:items-start justify-between gap-6">
        <div>
          <p className="text-2xl font-bold tracking-tight">Ordexe</p>
          <p className="text-sm text-muted-foreground">
            support@ordexe.app · ordexe.app
          </p>
        </div>
        <div className="sm:text-right space-y-1">
          <p className="text-xs font-semibold tracking-widest text-muted-foreground">INVOICE</p>
          <p className="text-lg font-semibold">{invoice.number}</p>
          <Badge variant={INVOICE_STATUS_COLORS[invoice.status]}>
            {STATUS_LABELS[invoice.status]}
          </Badge>
        </div>
      </header>

      <section className="grid sm:grid-cols-2 gap-6 text-sm">
        <div>
          <p className="text-xs font-semibold uppercase text-muted-foreground mb-1">Bill to</p>
          <p className="font-medium">{billTo?.name ?? invoice.store.name}</p>
          <p className="text-muted-foreground">{invoice.store.name}</p>
          {billTo && (
            <div className="text-muted-foreground">
              <p>{billTo.address}</p>
              <p>
                {[billTo.city, billTo.state, billTo.postcode].filter(Boolean).join(", ")}
              </p>
              <p>{billTo.email} · {billTo.phone}</p>
            </div>
          )}
        </div>
        <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 sm:justify-self-end">
          <dt className="text-muted-foreground">Issued</dt>
          <dd>{date(invoice.createdAt)}</dd>
          <dt className="text-muted-foreground">{invoice.status === "paid" ? "Paid" : "Due by"}</dt>
          <dd>{invoice.status === "paid" ? date(invoice.paidAt) : date(invoice.dueAt)}</dd>
        </dl>
      </section>

      <section className="text-sm">
        <div className="flex justify-between gap-4 border-b border-border pb-2 text-xs font-semibold uppercase text-muted-foreground">
          <span>Description</span>
          <span>Amount</span>
        </div>
        <div className="flex justify-between gap-4 py-3">
          <div>
            <p className="font-medium">
              {invoice.planName} plan, {invoice.billingCycle} (
              {invoice.cycles > 1 ? `${invoice.cycles} months` : BILLING_PERIODS[invoice.billingCycle]})
            </p>
            <p className="text-muted-foreground">
              {invoice.periodStart
                ? `${date(invoice.periodStart)} – ${date(invoice.periodEnd)}`
                : "Starts when paid"}
            </p>
          </div>
          <span>{formatMoney(invoice.unitPrice)}</span>
        </div>
        <div className="border-t border-border pt-1 sm:max-w-xs sm:ml-auto">
          <AmountSummary
            {...invoice}
            dueLabel={invoice.status === "paid" ? "Total" : "Amount due"}
          />
        </div>
      </section>

      {paid.length > 0 && (
        <section className="text-sm">
          <p className="text-xs font-semibold uppercase text-muted-foreground mb-2">Payment</p>
          {paid.map((payment) => (
            <dl key={payment.publicId} className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-1">
              <dt className="text-muted-foreground">Date</dt>
              <dd>{moment(payment.paidAt).format("D MMM YYYY, h:mm A")}</dd>
              <dt className="text-muted-foreground">Method</dt>
              <dd>{payment.method === "wallet" ? "Ordexe wallet" : (payment.paymentMethod ?? "EPS")}</dd>
              {!payment.appliedToInvoice && (
                <>
                  <dt className="text-muted-foreground">Status</dt>
                  <dd>Credited to wallet</dd>
                </>
              )}
              {payment.method === "eps" && (
                <>
                  <dt className="text-muted-foreground">Paid</dt>
                  <dd>{formatMoney(payment.amount)}</dd>
                  <dt className="text-muted-foreground">Processing charge</dt>
                  <dd>{formatMoney(payment.processingCharge ?? 0)}</dd>
                  <dt className="text-muted-foreground">Total charged</dt>
                  <dd className="font-medium">{formatMoney(payment.totalCharged ?? payment.amount)}</dd>
                  <dt className="text-muted-foreground">EPS reference</dt>
                  <dd>{payment.epsTransactionId ?? "—"}</dd>
                </>
              )}
            </dl>
          ))}
        </section>
      )}

      {actions && <div className="print:hidden">{actions}</div>}

      <footer className="border-t border-border pt-4 text-xs text-muted-foreground space-y-1">
        <p>This invoice is computer-generated and needs no signature. No VAT is charged.</p>
        <p>
          <Link href="/terms" className="underline">Terms</Link> ·{" "}
          <Link href="/refund" className="underline">Refund Policy</Link> · Questions:
          support@ordexe.app
        </p>
      </footer>
    </article>
  );
}
