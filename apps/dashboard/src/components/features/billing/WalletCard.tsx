"use client";

import { useState } from "react";
import moment from "moment";
import { Button } from "@ordexe/ui/components/button";
import { Card, CardContent } from "@ordexe/ui/components/card";
import { Skeleton } from "@ordexe/ui/components/skeleton";
import { useWallet } from "@/hooks/use-billing";
import { formatMoney } from "@ordexe/shared/lib/format";
import type { WalletEntry } from "@/types/billing";

const REASONS: Record<WalletEntry["reason"], string> = {
  "plan-change": "Credit from your previous plan",
  "late-payment": "Payment that couldn't be applied",
  invoice: "Paid an invoice",
  adjustment: "Adjustment",
};

/** Ordexe credit: pays invoices first, never paid out. */
export function WalletCard({ storePublicId }: { storePublicId: string }) {
  const [page, setPage] = useState(1);
  const { data, isLoading } = useWallet(storePublicId, page);
  const pages = data ? Math.ceil(data.entries.total / data.entries.limit) : 1;

  return (
    <Card>
      <CardContent>
        <div className="border-b border-border pb-4 mb-4 flex items-start justify-between gap-4">
          <div>
            <h3 className="text-base font-semibold text-foreground">Wallet</h3>
            <p className="text-xs text-muted-foreground mt-0.5">
              Credit from plan changes and from payments that couldn&apos;t
              be applied. It pays your next invoices first and can&apos;t be
              withdrawn as cash.
            </p>
          </div>
          <div className="text-right shrink-0">
            <p className="text-2xl font-semibold tracking-tight">
              {data ? formatMoney(data.balance) : "—"}
            </p>
            {data && data.held > 0 && (
              <p className="text-xs text-muted-foreground">
                {formatMoney(data.held)} set aside for your open invoice
              </p>
            )}
          </div>
        </div>

        {isLoading && <Skeleton className="h-24 rounded-xl" />}
        {data && data.entries.data.length === 0 && (
          <p className="text-sm text-muted-foreground">No wallet activity yet.</p>
        )}
        {data && data.entries.data.length > 0 && (
          <ul className="divide-y divide-border text-sm">
            {data.entries.data.map((entry) => (
              <li key={entry.publicId} className="flex items-center justify-between gap-4 py-2.5">
                <div className="min-w-0">
                  <p className="font-medium">
                    {REASONS[entry.reason]}
                    {entry.invoice && (
                      <span className="text-muted-foreground font-normal"> · {entry.invoice.number}</span>
                    )}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {moment(entry.createdAt).format("D MMM YYYY, h:mm A")}
                    {entry.note && ` · ${entry.note}`}
                  </p>
                </div>
                <div className="text-right shrink-0">
                  <p className={entry.kind === "credit" ? "font-medium text-green-700 dark:text-green-400" : "font-medium"}>
                    {entry.kind === "credit" ? "+" : "−"}
                    {formatMoney(entry.amount)}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Balance {formatMoney(entry.balanceAfter)}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        )}
        {pages > 1 && (
          <Pager page={page} pages={pages} onChange={setPage} />
        )}
      </CardContent>
    </Card>
  );
}

export function Pager({
  page,
  pages,
  onChange,
}: {
  page: number;
  pages: number;
  onChange: (page: number) => void;
}) {
  return (
    <div className="flex items-center justify-end gap-2 pt-3">
      <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => onChange(page - 1)}>
        Previous
      </Button>
      <span className="text-xs text-muted-foreground">
        {page} / {pages}
      </span>
      <Button variant="outline" size="sm" disabled={page >= pages} onClick={() => onChange(page + 1)}>
        Next
      </Button>
    </div>
  );
}
