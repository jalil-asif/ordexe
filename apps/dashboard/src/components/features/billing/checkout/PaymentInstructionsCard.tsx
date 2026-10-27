import { Card, CardContent } from "@ordexe/ui/components/card";
import { CopyButton } from "@/components/common/CopyButton";
import { formatCurrency } from "@/lib/subscription";
import type { PaymentChannel } from "@/types/billing";
import { PaymentProviderMark } from "../PaymentProviderMark";

interface PaymentInstructionsCardProps {
  channel: PaymentChannel;
  amount: number;
}

export function PaymentInstructionsCard({
  channel,
  amount,
}: PaymentInstructionsCardProps) {
  const steps = (channel.instructions ?? "")
    .split("\n")
    .map((step) => step.trim())
    .filter(Boolean);

  return (
    <Card>
      <CardContent className="space-y-5">
        <div className="flex items-center gap-3">
          <PaymentProviderMark provider={channel.provider} label={channel.label} />
          <div>
            <h3 className="text-base font-semibold">Pay with {channel.label}</h3>
            <p className="text-xs text-muted-foreground">
              Send the exact amount, then submit your transaction ID.
            </p>
          </div>
        </div>

        <dl className="divide-y divide-border rounded-xl border border-border">
          <div className="flex items-center justify-between gap-3 px-4 py-3">
            <dt className="text-sm text-muted-foreground">
              {channel.label} number
              {channel.accountType && (
                <span className="ml-1 capitalize">({channel.accountType})</span>
              )}
            </dt>
            <dd className="flex items-center gap-1">
              <span className="font-mono text-base font-semibold">
                {channel.accountNumber}
              </span>
              <CopyButton
                value={channel.accountNumber}
                label={`Copy ${channel.label} number`}
              />
            </dd>
          </div>
          {channel.accountName && (
            <div className="flex items-center justify-between gap-3 px-4 py-3">
              <dt className="text-sm text-muted-foreground">Account name</dt>
              <dd className="text-sm font-medium">{channel.accountName}</dd>
            </div>
          )}
          <div className="flex items-center justify-between gap-3 px-4 py-3">
            <dt className="text-sm text-muted-foreground">Amount</dt>
            <dd className="flex items-center gap-1">
              <span className="text-base font-semibold">
                {formatCurrency(amount)}
              </span>
              <CopyButton value={String(amount)} label="Copy amount" />
            </dd>
          </div>
        </dl>

        {steps.length > 0 && (
          <ol className="space-y-2">
            {steps.map((step, index) => (
              <li key={step} className="flex gap-3 text-sm text-muted-foreground">
                <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-muted text-xs font-semibold text-foreground">
                  {index + 1}
                </span>
                <span>{step}</span>
              </li>
            ))}
          </ol>
        )}
      </CardContent>
    </Card>
  );
}
