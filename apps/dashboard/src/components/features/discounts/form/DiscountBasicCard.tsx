"use client";

import React from "react";
import type {
  UseFormRegister,
  UseFormSetValue,
  UseFormWatch,
  FieldErrors,
} from "react-hook-form";
import { Sparkles } from "lucide-react";
import { Input } from "@ordexe/ui/components/input";
import { Label } from "@ordexe/ui/components/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@ordexe/ui/components/select";
import { useGenerateDiscountCode } from "@/hooks/use-discounts";
import type { DiscountFormValues } from "./DiscountFormView";
import {
  DISCOUNT_TYPE,
  DISCOUNT_MIN_REQUIREMENT,
  DISCOUNT_VALUE_TYPE,
  type DiscountType,
} from "@/types/discount";

interface DiscountBasicCardProps {
  storePublicId: string;
  isEditing?: boolean;
  register: UseFormRegister<DiscountFormValues>;
  setValue: UseFormSetValue<DiscountFormValues>;
  watch: UseFormWatch<DiscountFormValues>;
  errors: FieldErrors<DiscountFormValues>;
}

export function DiscountBasicCard({
  storePublicId,
  isEditing = false,
  register,
  setValue,
  watch,
  errors,
}: DiscountBasicCardProps) {
  const watchType = watch("type") as DiscountType;

  const { mutate: generateCode, isPending: isGenerating } =
    useGenerateDiscountCode({
      onSuccess: (data) => {
        setValue("code", data.code, { shouldValidate: true });
      },
    });

  const handleTypeChange = (value: string) => {
    if (isEditing) return;
    const type = value as DiscountType;
    setValue("type", type);

    if (type === DISCOUNT_TYPE.ORDER_VALUE) {
      setValue("minimumRequirement", DISCOUNT_MIN_REQUIREMENT.MIN_PURCHASE_AMOUNT);
      if (!watch("minimumPurchaseAmount")) {
        setValue("minimumPurchaseAmount", 0);
      }
    } else if (type === DISCOUNT_TYPE.FREE_DELIVERY) {
      setValue("valueType", undefined);
      setValue("value", undefined);
    } else {
      if (!watch("valueType")) setValue("valueType", DISCOUNT_VALUE_TYPE.PERCENTAGE);
      if (!watch("value")) setValue("value", 10);
    }
  };

  const typeLabels: Record<DiscountType, string> = {
    [DISCOUNT_TYPE.DISCOUNT_CODE]: "Discount code",
    [DISCOUNT_TYPE.ORDER_VALUE]: "Order value discount",
    [DISCOUNT_TYPE.FREE_DELIVERY]: "Free delivery",
  };

  return (
    <div className="rounded-2xl border border-border bg-card p-6 shadow-2xs space-y-5">
      {/* Type Field */}
      <div className="space-y-2">
        <Label className="text-sm font-medium text-foreground">Type</Label>
        {isEditing ? (
          <Input
            disabled
            value={typeLabels[watchType] || watchType}
            className="h-10 text-sm bg-muted/60 text-muted-foreground font-medium"
          />
        ) : (
          <Select value={watchType} onValueChange={handleTypeChange}>
            <SelectTrigger className="h-10 text-sm w-full">
              <SelectValue placeholder="Select discount type" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem
                value={DISCOUNT_TYPE.DISCOUNT_CODE}
                className="cursor-pointer text-sm"
              >
                Discount code
              </SelectItem>
              <SelectItem
                value={DISCOUNT_TYPE.ORDER_VALUE}
                className="cursor-pointer text-sm"
              >
                Order value discount
              </SelectItem>
              <SelectItem
                value={DISCOUNT_TYPE.FREE_DELIVERY}
                className="cursor-pointer text-sm"
              >
                Free delivery
              </SelectItem>
            </SelectContent>
          </Select>
        )}
      </div>

      {/* Title Field */}
      <div className="space-y-2">
        <Label
          htmlFor="disc-title"
          className="text-sm font-medium text-foreground"
        >
          Title <span className="text-destructive">*</span>
        </Label>
        <Input
          id="disc-title"
          placeholder="e.g. World Cup 20% Off"
          {...register("title")}
          className={`h-10 text-sm ${
            errors.title
              ? "border-destructive focus-visible:ring-destructive"
              : ""
          }`}
        />
        {errors.title && (
          <p className="text-xs text-destructive font-medium">
            {errors.title.message}
          </p>
        )}
      </div>

      {/* Code Field (if applicable) */}
      {watchType !== DISCOUNT_TYPE.ORDER_VALUE && (
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <Label
              htmlFor="disc-code"
              className="text-sm font-medium text-foreground"
            >
              Code <span className="text-destructive">*</span>
            </Label>
            <button
              type="button"
              onClick={() => generateCode({ storePublicId })}
              disabled={isGenerating}
              className="text-xs text-primary font-medium inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Sparkles className="size-3.5" />
              <span>
                {isGenerating ? "Generating..." : "Generate random code"}
              </span>
            </button>
          </div>
          <Input
            id="disc-code"
            placeholder="e.g. WORLDCUP20"
            {...register("code")}
            className={`w-full h-10 font-mono text-sm uppercase ${
              errors.code
                ? "border-destructive focus-visible:ring-destructive"
                : ""
            }`}
          />
          {errors.code && (
            <p className="text-xs text-destructive font-medium">
              {errors.code.message}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
