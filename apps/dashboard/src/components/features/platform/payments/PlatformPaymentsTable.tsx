"use client";

import { format } from "date-fns";
import { Badge } from "@ordexe/ui/components/badge";
import { Button } from "@ordexe/ui/components/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@ordexe/ui/components/table";
import { CopyButton } from "@/components/common/CopyButton";
import { formatAmount, formatBillingCycle } from "@/lib/subscription";
import {
  PAYMENT_REQUEST_STATUS,
  PAYMENT_REQUEST_STATUS_COLORS,
  PAYMENT_REQUEST_STATUS_LABELS,
  type PlatformPaymentRequest,
} from "@/types/billing";
import type { ReviewAction } from "./ReviewPaymentRequestDialog";

interface PlatformPaymentsTableProps {
  requests: PlatformPaymentRequest[];
  isLoading: boolean;
  onReview: (request: PlatformPaymentRequest, action: ReviewAction) => void;
}

function ReviewActions({
  request,
  onReview,
}: {
  request: PlatformPaymentRequest;
  onReview: PlatformPaymentsTableProps["onReview"];
}) {
  if (request.status !== PAYMENT_REQUEST_STATUS.PENDING) {
    return (
      <span className="text-xs text-muted-foreground">
        {request.reviewedBy ? `by ${request.reviewedBy.name}` : "—"}
      </span>
    );
  }
  return (
    <div className="flex items-center justify-end gap-2">
      <Button size="sm" variant="outline" onClick={() => onReview(request, "reject")}>
        Reject
      </Button>
      <Button size="sm" onClick={() => onReview(request, "approve")}>
        Approve
      </Button>
    </div>
  );
}

function StatusBadge({ request }: { request: PlatformPaymentRequest }) {
  return (
    <Badge variant={PAYMENT_REQUEST_STATUS_COLORS[request.status]}>
      {PAYMENT_REQUEST_STATUS_LABELS[request.status]}
    </Badge>
  );
}

export function PlatformPaymentsTable({
  requests,
  isLoading,
  onReview,
}: PlatformPaymentsTableProps) {
  if (isLoading) {
    return (
      <div className="p-8 text-center text-sm font-medium text-muted-foreground animate-pulse">
        Loading payment requests...
      </div>
    );
  }

  if (requests.length === 0) {
    return (
      <div className="p-8 text-center text-sm text-muted-foreground">
        No payment requests here.
      </div>
    );
  }

  return (
    <>
      {/* Mobile */}
      <ul className="md:hidden divide-y divide-border">
        {requests.map((request) => (
          <li key={request.id} className="p-4 space-y-2">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="font-medium text-sm truncate">{request.store.name}</p>
                <p className="text-xs text-muted-foreground truncate">
                  {request.requestedBy.email}
                </p>
              </div>
              <StatusBadge request={request} />
            </div>
            <p className="text-sm">
              {request.plan.name} · {formatBillingCycle(request.price.billingCycle)} ·{" "}
              <span className="font-semibold">{formatAmount(request.amount)}</span>
            </p>
            <p className="text-xs text-muted-foreground">
              {request.channel.label} · <span className="font-mono">{request.trxId}</span> ·{" "}
              {request.senderPhone}
            </p>
            <div className="flex items-center justify-between gap-3">
              <span className="text-xs text-muted-foreground">
                {format(new Date(request.createdAt), "dd MMM yyyy, HH:mm")}
              </span>
              <ReviewActions request={request} onReview={onReview} />
            </div>
          </li>
        ))}
      </ul>

      {/* Desktop */}
      <div className="hidden md:block overflow-x-auto">
        <Table>
          <TableHeader className="bg-subtle/50">
            <TableRow className="border-border">
              <TableHead className="pl-4">Submitted</TableHead>
              <TableHead>Store</TableHead>
              <TableHead>Plan</TableHead>
              <TableHead>Amount</TableHead>
              <TableHead>Payment</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right pr-4">Review</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {requests.map((request) => (
              <TableRow key={request.id} className="border-border">
                <TableCell className="pl-4 text-muted-foreground whitespace-nowrap">
                  {format(new Date(request.createdAt), "dd MMM yyyy, HH:mm")}
                </TableCell>
                <TableCell>
                  <p className="font-medium">{request.store.name}</p>
                  <p className="text-xs text-muted-foreground">
                    /{request.store.slug} · {request.requestedBy.email}
                  </p>
                </TableCell>
                <TableCell className="whitespace-nowrap">
                  {request.plan.name} · {formatBillingCycle(request.price.billingCycle)}
                </TableCell>
                <TableCell className="font-semibold tabular-nums">
                  {formatAmount(request.amount)}
                </TableCell>
                <TableCell>
                  <div className="flex items-center gap-1">
                    <span className="font-mono text-xs">{request.trxId}</span>
                    <CopyButton value={request.trxId} label="Copy transaction ID" />
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {request.channel.label} · {request.senderPhone}
                  </p>
                </TableCell>
                <TableCell>
                  <StatusBadge request={request} />
                </TableCell>
                <TableCell className="pr-4 text-right">
                  <ReviewActions request={request} onReview={onReview} />
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </>
  );
}
