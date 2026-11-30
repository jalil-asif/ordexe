"use client";

import { Controller, useFormContext } from "react-hook-form";
import { PhoneInput } from "@ordexe/ui/components/phone-input";
import { Card, CardContent } from "@ordexe/ui/components/card";
import { Input } from "@ordexe/ui/components/input";
import { Label } from "@ordexe/ui/components/label";
import { Textarea } from "@ordexe/ui/components/textarea";
import type { ResolvedCheckoutFields } from "./checkout-fields";
import type { CheckoutFormValues } from "./CheckoutForm";
import { phoneProblem } from "@ordexe/shared/lib/phone";

interface CustomerFieldsCardProps {
  fields: ResolvedCheckoutFields;
  /** False when the shopper picks up, so no address is asked for. */
  showAddress: boolean;
  /** Set when the details were filled in from this device's last order. */
  rememberedName?: string | null;
  onForget?: () => void;
}

export function CustomerFieldsCard({
  fields,
  showAddress,
  rememberedName,
  onForget,
}: CustomerFieldsCardProps) {
  const {
    register,
    control,
    formState: { errors },
  } = useFormContext<CheckoutFormValues>();

  return (
    <Card>
      <CardContent>
        <div className="border-b border-border pb-2 mb-3 space-y-0.5">
          <h4 className="font-semibold text-base">Your details</h4>
          {rememberedName && (
            <p className="text-xs text-muted-foreground">
              Welcome back, {rememberedName}. We filled in your details from
              your last order.{" "}
              <button
                type="button"
                onClick={onForget}
                className="font-medium text-foreground underline underline-offset-2"
              >
                Not you?
              </button>
            </p>
          )}
        </div>

        <div className="space-y-4 pt-1">
          {fields.name.enabled && (
            <div className="space-y-1.5">
              <Label htmlFor="customerName">
                {fields.name.label}{" "}
                {fields.name.required && (
                  <span className="text-destructive">*</span>
                )}
              </Label>
              <Input
                id="customerName"
                {...register("customerName", {
                  required: fields.name.required
                    ? `${fields.name.label} is required`
                    : false,
                })}
                placeholder={
                  fields.name.placeholder ??
                  `Enter ${fields.name.label.toLowerCase()}`
                }
              />
              {errors.customerName && (
                <p className="text-xs text-destructive font-medium">
                  {errors.customerName.message}
                </p>
              )}
            </div>
          )}

          {fields.phone.enabled && (
            <div className="space-y-1.5">
              <Label htmlFor="customerPhone">
                {fields.phone.label}{" "}
                {fields.phone.required && (
                  <span className="text-destructive">*</span>
                )}
              </Label>
              <Controller
                control={control}
                name="customerPhone"
                rules={{
                  required: fields.phone.required
                    ? `${fields.phone.label} is required`
                    : false,
                  validate: (phone) => !phone || (phoneProblem(phone) ?? true),
                }}
                render={({ field }) => (
                  <PhoneInput
                    id="customerPhone"
                    value={field.value}
                    onChange={field.onChange}
                    onBlur={field.onBlur}
                    aria-invalid={Boolean(errors.customerPhone)}
                  />
                )}
              />
              {errors.customerPhone && (
                <p className="text-xs text-destructive font-medium">
                  {errors.customerPhone.message}
                </p>
              )}
            </div>
          )}

          {fields.email.enabled && (
            <div className="space-y-1.5">
              <Label htmlFor="customerEmail">
                {fields.email.label}{" "}
                {fields.email.required && (
                  <span className="text-destructive">*</span>
                )}
              </Label>
              <Input
                id="customerEmail"
                type="email"
                {...register("customerEmail", {
                  required: fields.email.required
                    ? `${fields.email.label} is required`
                    : false,
                })}
                placeholder={fields.email.placeholder ?? "you@example.com"}
              />
              {errors.customerEmail && (
                <p className="text-xs text-destructive font-medium">
                  {errors.customerEmail.message}
                </p>
              )}
            </div>
          )}

          {showAddress && (
            <div className="space-y-1.5">
              <Label htmlFor="customerAddress">
                {fields.address.label}{" "}
                {fields.address.required && (
                  <span className="text-destructive">*</span>
                )}
              </Label>
              <Textarea
                id="customerAddress"
                autoComplete="street-address"
                {...register("customerAddress", {
                  required: fields.address.required
                    ? `${fields.address.label} is required`
                    : false,
                  maxLength: {
                    value: 500,
                    message: "Please keep the address under 500 characters",
                  },
                })}
                placeholder={
                  fields.address.placeholder ?? "House, road, area, city"
                }
                className="min-h-20"
              />
              {errors.customerAddress && (
                <p className="text-xs text-destructive font-medium">
                  {errors.customerAddress.message}
                </p>
              )}
            </div>
          )}

          {fields.note.enabled && (
            <div className="space-y-1.5">
              <Label
                htmlFor="note"
                className="text-xs font-semibold uppercase tracking-wider text-muted-foreground"
              >
                {fields.note.label}{" "}
                {fields.note.required && (
                  <span className="text-destructive">*</span>
                )}
              </Label>
              <Textarea
                id="note"
                {...register("note", {
                  required: fields.note.required
                    ? `${fields.note.label} is required`
                    : false,
                })}
                placeholder={
                  fields.note.placeholder ?? "e.g. Please call before arriving"
                }
                className="min-h-20"
              />
              {errors.note && (
                <p className="text-xs text-destructive font-medium">
                  {errors.note.message}
                </p>
              )}
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
