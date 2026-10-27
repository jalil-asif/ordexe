"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@ordexe/ui/components/button";
import { Card, CardContent } from "@ordexe/ui/components/card";
import { Input } from "@ordexe/ui/components/input";
import { Textarea } from "@ordexe/ui/components/textarea";
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldError,
  FieldLabel,
} from "@ordexe/ui/components/field";
import { useCreatePaymentRequest } from "@/hooks/use-billing";
import { formatApiErrorDetails } from "@ordexe/shared/lib/https";
import {
  getTrxIdHint,
  normalizeBdPhone,
  paymentRequestFormSchema,
  type PaymentRequestFormInput,
  type PaymentRequestFormValues,
} from "@/schemas/billing.schema";
import type { PaymentChannel, PaymentRequest } from "@/types/billing";

interface PaymentRequestFormProps {
  storeId: string;
  priceId: string | undefined;
  channel: PaymentChannel;
  onBack?: () => void;
  onSubmitted: (request: PaymentRequest) => void;
}

export function PaymentRequestForm({
  storeId,
  priceId,
  channel,
  onBack,
  onSubmitted,
}: PaymentRequestFormProps) {
  const createRequest = useCreatePaymentRequest(storeId);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<PaymentRequestFormInput, unknown, PaymentRequestFormValues>({
    resolver: zodResolver(paymentRequestFormSchema),
    defaultValues: {
      provider: channel.provider,
      trxId: "",
      senderPhone: "",
      note: "",
    },
  });

  const onSubmit = (values: PaymentRequestFormValues) => {
    if (!priceId) {
      toast.error("Plans are still loading. Please try again in a moment.");
      return;
    }

    createRequest.mutate(
      {
        subscriptionPriceId: priceId,
        paymentChannelId: channel.id,
        trxId: values.trxId,
        senderPhone: normalizeBdPhone(values.senderPhone),
        note: values.note || undefined,
      },
      {
        onSuccess: (request) => {
          toast.success("Payment submitted for review", {
            description: "We'll activate your plan once it's verified.",
          });
          onSubmitted(request);
        },
        onError: (error) => {
          toast.error(error.message || "Could not submit your payment", {
            description: formatApiErrorDetails(error),
          });
        },
      },
    );
  };

  return (
    <Card>
      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
          <div>
            <h3 className="text-base font-semibold">Confirm your payment</h3>
            <p className="text-xs text-muted-foreground mt-0.5">
              Enter the details from your {channel.label} confirmation SMS.
            </p>
          </div>

          <input type="hidden" {...register("provider")} />

          <Field data-invalid={Boolean(errors.trxId)}>
            <FieldLabel htmlFor="trxId">Transaction ID</FieldLabel>
            <FieldContent>
              <Input
                id="trxId"
                autoComplete="off"
                autoCapitalize="characters"
                spellCheck={false}
                placeholder="e.g. 9HK7A1B2C3"
                className="font-mono uppercase"
                aria-invalid={Boolean(errors.trxId)}
                {...register("trxId")}
              />
              <FieldDescription>{getTrxIdHint(channel.provider)}</FieldDescription>
            </FieldContent>
            <FieldError errors={[errors.trxId]} />
          </Field>

          <Field data-invalid={Boolean(errors.senderPhone)}>
            <FieldLabel htmlFor="senderPhone">Sent from number</FieldLabel>
            <FieldContent>
              <Input
                id="senderPhone"
                type="tel"
                inputMode="tel"
                autoComplete="tel"
                placeholder="01712345678"
                aria-invalid={Boolean(errors.senderPhone)}
                {...register("senderPhone")}
              />
            </FieldContent>
            <FieldError errors={[errors.senderPhone]} />
          </Field>

          <Field data-invalid={Boolean(errors.note)}>
            <FieldLabel htmlFor="note">
              Note <span className="text-muted-foreground font-normal">(optional)</span>
            </FieldLabel>
            <FieldContent>
              <Textarea
                id="note"
                rows={2}
                placeholder="Anything we should know about this payment"
                {...register("note")}
              />
            </FieldContent>
            <FieldError errors={[errors.note]} />
          </Field>

          <div className="flex items-center justify-between gap-3 pt-1">
            {onBack ? (
              <Button type="button" variant="ghost" onClick={onBack}>
                Back
              </Button>
            ) : (
              <span />
            )}
            <Button type="submit" disabled={createRequest.isPending || !priceId}>
              {createRequest.isPending && <Loader2 className="animate-spin" />}
              Submit for review
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
