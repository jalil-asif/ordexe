"use client";

import { useState } from "react";
import Link from "next/link";
import moment from "moment";
import { Badge } from "@ordexe/ui/components/badge";
import { Card, CardContent } from "@ordexe/ui/components/card";
import { Skeleton } from "@ordexe/ui/components/skeleton";
import { useInvoices } from "@/hooks/use-billing";
import { formatMoney } from "@ordexe/shared/lib/format";
import { INVOICE_STATUS_COLORS } from "@/types/billing";
import { STATUS_LABELS } from "./InvoiceDocument";
import { Pager } from "@/components/common/Pager";

export function InvoicesCard({ storePublicId }: { storePublicId: string }) {
  const [page, setPage] = useState(1);
  const { data, isLoading } = useInvoices(storePublicId, page);
  const pages = data?.meta.totalPages ?? 1;

  return (
    <Card>
      <CardContent>
        <div className="border-b border-border pb-4 mb-2">
          <h3 className="text-base font-semibold text-foreground">Invoices</h3>
          <p className="text-xs text-muted-foreground mt-0.5">
            Open one to see its payments or print it.
          </p>
        </div>

        {isLoading && <Skeleton className="h-24 rounded-xl" />}
        {data && data.data.length === 0 && (
          <p className="text-sm text-muted-foreground py-3">No invoices yet.</p>
        )}
        <ul className="divide-y divide-border text-sm">
          {data?.data.map((invoice) => (
            <li key={invoice.publicId}>
              <Link
                href={`/admin/stores/${storePublicId}/settings/billing/invoices/${invoice.publicId}`}
                className="flex items-center justify-between gap-4 py-3 hover:bg-muted/40 -mx-2 px-2 rounded-md"
              >
                <div className="min-w-0">
                  <p className="font-medium">{invoice.number}</p>
                  <p className="text-xs text-muted-foreground">
                    {invoice.planName} ({invoice.billingCycle}) ·{" "}
                    {moment(invoice.createdAt).format("D MMM YYYY")}
                  </p>
                </div>
                <div className="flex items-center gap-3 shrink-0">
                  <span className="font-medium">{formatMoney(Number(invoice.unitPrice) - Number(invoice.discountAmount))}</span>
                  <Badge variant={INVOICE_STATUS_COLORS[invoice.status]}>
                    {STATUS_LABELS[invoice.status]}
                  </Badge>
                </div>
              </Link>
            </li>
          ))}
        </ul>
        {pages > 1 && <Pager page={page} pages={pages} onChange={setPage} />}
      </CardContent>
    </Card>
  );
}
