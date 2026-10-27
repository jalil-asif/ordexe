"use client";

import { format } from "date-fns";
import { Badge } from "@ordexe/ui/components/badge";
import { Card } from "@ordexe/ui/components/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@ordexe/ui/components/table";
import { useStorePaymentRequests } from "@/hooks/use-billing";
import { formatAmount, formatBillingCycle } from "@/lib/subscription";
import {
  PAYMENT_REQUEST_STATUS_COLORS,
  PAYMENT_REQUEST_STATUS_LABELS,
  type PaymentRequest,
} from "@/types/billing";

const HISTORY_QUERY = { limit: 50 };

function StatusBadge({ request }: { request: PaymentRequest }) {
  return (
    <Badge variant={PAYMENT_REQUEST_STATUS_COLORS[request.status]}>
      {PAYMENT_REQUEST_STATUS_LABELS[request.status]}
    </Badge>
  );
}

export function PaymentHistoryCard({ storeId }: { storeId: string }) {
  const { data, isLoading, isError } = useStorePaymentRequests(
    storeId,
    HISTORY_QUERY,
  );
  const requests = data?.data ?? [];

  return (
    <Card className="overflow-hidden gap-0 py-0">
      <div className="px-6 py-4 border-b border-border">
        <h3 className="text-base font-semibold text-foreground">Payment history</h3>
        <p className="text-xs text-muted-foreground mt-0.5">
          Every payment you&apos;ve submitted and its review status
        </p>
      </div>

      {isLoading ? (
        <div className="p-8 text-center text-sm font-medium text-muted-foreground animate-pulse">
          Loading payments...
        </div>
      ) : isError ? (
        <div className="p-8 text-center text-sm text-muted-foreground">
          Payment history could not be loaded.
        </div>
      ) : requests.length === 0 ? (
        <div className="p-8 text-center text-sm text-muted-foreground">
          No payments yet.
        </div>
      ) : (
        <>
          {/* Mobile */}
          <ul className="sm:hidden divide-y divide-border">
            {requests.map((request) => (
              <li key={request.id} className="p-4 space-y-1.5">
                <div className="flex items-center justify-between gap-3">
                  <span className="text-sm font-medium">
                    {request.plan.name} · {formatBillingCycle(request.price.billingCycle)}
                  </span>
                  <StatusBadge request={request} />
                </div>
                <p className="text-xs text-muted-foreground">
                  {formatAmount(request.amount)} via {request.channel.label} ·{" "}
                  <span className="font-mono">{request.trxId}</span>
                </p>
                <p className="text-xs text-muted-foreground">
                  {format(new Date(request.createdAt), "dd MMM yyyy")}
                </p>
                {request.rejectionReason && (
                  <p className="text-xs text-destructive">{request.rejectionReason}</p>
                )}
              </li>
            ))}
          </ul>

          {/* Desktop */}
          <div className="hidden sm:block overflow-x-auto">
            <Table>
              <TableHeader className="bg-subtle/50">
                <TableRow className="border-border">
                  <TableHead className="pl-6">Date</TableHead>
                  <TableHead>Plan</TableHead>
                  <TableHead>Amount</TableHead>
                  <TableHead>Method</TableHead>
                  <TableHead>TrxID</TableHead>
                  <TableHead className="pr-6">Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {requests.map((request) => (
                  <TableRow key={request.id} className="border-border align-top">
                    <TableCell className="pl-6 text-muted-foreground">
                      {format(new Date(request.createdAt), "dd MMM yyyy")}
                    </TableCell>
                    <TableCell>
                      {request.plan.name} · {formatBillingCycle(request.price.billingCycle)}
                    </TableCell>
                    <TableCell className="tabular-nums">
                      {formatAmount(request.amount)}
                    </TableCell>
                    <TableCell>{request.channel.label}</TableCell>
                    <TableCell className="font-mono text-xs">{request.trxId}</TableCell>
                    <TableCell className="pr-6">
                      <div className="space-y-1">
                        <StatusBadge request={request} />
                        {request.rejectionReason && (
                          <p className="text-xs text-destructive max-w-56 whitespace-normal">
                            {request.rejectionReason}
                          </p>
                        )}
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </>
      )}
    </Card>
  );
}
