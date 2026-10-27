"use client";

import { AlertCircle } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@ordexe/ui/components/alert";
import { Button } from "@ordexe/ui/components/button";
import { Skeleton } from "@ordexe/ui/components/skeleton";
import { cn } from "@ordexe/ui/lib/utils";
import type { PaymentChannel } from "@/types/billing";
import { PaymentProviderMark } from "../PaymentProviderMark";

interface PaymentChannelStepProps {
  channels: PaymentChannel[] | undefined;
  isLoading: boolean;
  isError: boolean;
  onRetry: () => void;
  selectedId: string | null;
  onSelect: (channelId: string) => void;
  onBack?: () => void;
  onContinue: () => void;
}

export function PaymentChannelStep({
  channels,
  isLoading,
  isError,
  onRetry,
  selectedId,
  onSelect,
  onBack,
  onContinue,
}: PaymentChannelStepProps) {
  if (isLoading) {
    return (
      <div className="grid gap-3 sm:grid-cols-2">
        <Skeleton className="h-20 rounded-2xl" />
        <Skeleton className="h-20 rounded-2xl" />
      </div>
    );
  }

  if (isError || !channels) {
    return (
      <Alert variant="destructive">
        <AlertCircle />
        <AlertTitle>Payment methods could not be loaded</AlertTitle>
        <AlertDescription>
          <Button variant="link" className="px-0 h-auto" onClick={onRetry}>
            Try again
          </Button>
        </AlertDescription>
      </Alert>
    );
  }

  if (channels.length === 0) {
    return (
      <Alert>
        <AlertCircle />
        <AlertTitle>No payment methods available yet</AlertTitle>
        <AlertDescription>
          Please contact support to upgrade your plan.
        </AlertDescription>
      </Alert>
    );
  }

  return (
    <div className="space-y-5">
      <div
        role="radiogroup"
        aria-label="Payment method"
        className="grid gap-3 sm:grid-cols-2"
      >
        {channels.map((channel) => {
          const isSelected = channel.id === selectedId;
          return (
            <button
              key={channel.id}
              type="button"
              role="radio"
              aria-checked={isSelected}
              onClick={() => onSelect(channel.id)}
              className={cn(
                "flex items-center gap-3 rounded-2xl border bg-card p-4 text-left transition-colors",
                isSelected
                  ? "border-primary ring-2 ring-primary/20"
                  : "border-border hover:border-primary/40",
              )}
            >
              <PaymentProviderMark provider={channel.provider} label={channel.label} />
              <div className="min-w-0">
                <p className="font-semibold text-sm">{channel.label}</p>
                <p className="text-xs text-muted-foreground">
                  Send money from your {channel.label} account
                </p>
              </div>
            </button>
          );
        })}
      </div>

      <div className="flex items-center justify-between gap-3">
        {onBack ? (
          <Button type="button" variant="ghost" onClick={onBack}>
            Back
          </Button>
        ) : (
          <span />
        )}
        <Button type="button" onClick={onContinue} disabled={!selectedId}>
          Continue
        </Button>
      </div>
    </div>
  );
}
