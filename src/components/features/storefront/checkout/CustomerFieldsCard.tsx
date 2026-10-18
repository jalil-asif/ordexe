"use client";

import { useFormContext } from "react-hook-form";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import type { ResolvedCheckoutFields } from "./checkout-fields";
import type { CheckoutFormValues } from "./CheckoutClient";
import { INVALID_PHONE_MESSAGE, isValidPhone } from "@/lib/phone";

interface CustomerFieldsCardProps {
  fields: ResolvedCheckoutFields;
}

export function CustomerFieldsCard({ fields }: CustomerFieldsCardProps) {
  const {
    register,
    formState: { errors },
  } = useFormContext<CheckoutFormValues>();

  return (
    <Card>
      <CardContent>
        <div className="border-b border-border pb-2 mb-3">
          <h4 className="font-semibold text-base">Customer Identification</h4>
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
                placeholder={`Enter ${fields.name.label.toLowerCase()}`}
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
              <Input
                id="customerPhone"
                {...register("customerPhone", {
                  required: fields.phone.required
                    ? `${fields.phone.label} is required`
                    : false,
                  validate: (value) =>
                    !value?.trim() ||
                    isValidPhone(value) ||
                    INVALID_PHONE_MESSAGE,
                })}
                inputMode="tel"
                placeholder="+8801700000000"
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
                placeholder="john@example.com"
              />
              {errors.customerEmail && (
                <p className="text-xs text-destructive font-medium">
                  {errors.customerEmail.message}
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
                placeholder="e.g. Please call before arriving or exact instructions"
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
