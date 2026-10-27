import type { ReactNode } from "react";
import { format } from "date-fns";
import { Clock } from "lucide-react";
import { Badge } from "@ordexe/ui/components/badge";
import { Card, CardContent } from "@ordexe/ui/components/card";
import { formatAmount, formatBillingCycle } from "@/lib/subscription";
import {
  PAYMENT_REQUEST_STATUS_COLORS,
  PAYMENT_REQUEST_STATUS_LABELS,
  type PaymentRequest,
} from "@/types/billing";

interface PaymentUnderReviewCardProps {
  request: PaymentRequest;
  footer?: ReactNode;
}

export function PaymentUnderReviewCard({
  request,
  footer,
}: PaymentUnderReviewCardProps) {
  const rows: [string, ReactNode][] = [
    ["Plan", `${request.plan.name} · ${formatBillingCycle(request.price.billingCycle)}`],
    ["Amount", formatAmount(request.amount)],
    ["Paid with", request.channel.label],
    ["Transaction ID", <span key="trx" className="font-mono">{request.trxId}</span>],
    ["Sent from", request.senderPhone],
    ["Submitted", format(new Date(request.createdAt), "dd MMM yyyy, h:mm a")],
  ];

  return (
    <Card>
      <CardContent className="space-y-5">
        <div className="flex items-start gap-3">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-yellow-500/10 text-yellow-600">
            <Clock className="size-5" />
          </span>
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <h3 className="text-base font-semibold">Payment under review</h3>
              <Badge variant={PAYMENT_REQUEST_STATUS_COLORS[request.status]}>
                {PAYMENT_REQUEST_STATUS_LABELS[request.status]}
              </Badge>
            </div>
            <p className="text-sm text-muted-foreground">
              We usually verify payments within 24 hours. Your store stays on
              its current plan until then.
            </p>
          </div>
        </div>

        <dl className="divide-y divide-border rounded-xl border border-border">
          {rows.map(([label, value]) => (
            <div
              key={label}
              className="flex items-center justify-between gap-3 px-4 py-2.5 text-sm"
            >
              <dt className="text-muted-foreground">{label}</dt>
              <dd className="font-medium text-right">{value}</dd>
            </div>
          ))}
        </dl>

        {footer}
      </CardContent>
    </Card>
  );
}
