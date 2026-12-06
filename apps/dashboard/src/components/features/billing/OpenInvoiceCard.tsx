"use client";

import { useState } from "react";
import Link from "next/link";
import moment from "moment";
import { Button } from "@ordexe/ui/components/button";
import { Card, CardContent } from "@ordexe/ui/components/card";
import type { Invoice } from "@/types/billing";
import { useCan } from "@/hooks/use-permissions";
import { AmountSummary } from "./AmountSummary";
import { PayInvoiceDialog } from "./PayInvoiceDialog";
import { Permission } from "@/lib/permissions";

const KINDS = {
  new: "New plan",
  renewal: "Renewal",
  upgrade: "Upgrade",
  downgrade: "Plan change",
} as const;

interface OpenInvoiceCardProps {
  storePublicId: string;
  invoice: Invoice;
}

/** The store's unpaid invoice (one at most), e.g. the renewal emailed 7 days ahead. */
export function OpenInvoiceCard({ storePublicId, invoice }: OpenInvoiceCardProps) {
  const [paying, setPaying] = useState<Invoice | null>(null);
  const canManageBilling = useCan(Permission.BILLING_MANAGE);

  return (
    <Card className="border-warning/40">
      <CardContent>
        <div className="border-b border-border pb-4 mb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="text-base font-semibold text-foreground">
              {KINDS[invoice.kind]} invoice {invoice.number}
            </h3>
            <p className="text-xs text-muted-foreground mt-0.5">
              {invoice.planName} ({invoice.billingCycle}). Due by{" "}
              {moment(invoice.dueAt).format("D MMM YYYY, h:mm A")}.
            </p>
          </div>
          <div className="flex gap-2 self-start sm:self-auto">
            <Button variant="outline" size="sm" asChild>
              <Link href={`/admin/stores/${storePublicId}/settings/billing/invoices/${invoice.publicId}`}>
                View
              </Link>
            </Button>
            {canManageBilling && (
              <Button size="sm" onClick={() => setPaying(invoice)}>
                Pay now
              </Button>
            )}
          </div>
        </div>
        <AmountSummary {...invoice} />
      </CardContent>
      <PayInvoiceDialog
        storePublicId={storePublicId}
        invoice={paying}
        onClose={() => setPaying(null)}
      />
    </Card>
  );
}
