"use client";

import React from "react";
import type {
  FieldErrors,
  UseFormRegister,
  UseFormSetValue,
  UseFormWatch,
} from "react-hook-form";
import { HelpCircle } from "lucide-react";
import { Input } from "@ordexe/ui/components/input";
import { Label } from "@ordexe/ui/components/label";
import { RadioGroup, RadioGroupItem } from "@ordexe/ui/components/radio-group";
import type { DiscountFormValues } from "./DiscountFormView";
import {
  DISCOUNT_MIN_REQUIREMENT,
  type DiscountMinRequirement,
} from "@/types/discount";
import { useStore } from "@/hooks/use-stores";
import { getCurrencySymbol } from "@ordexe/shared/lib/format";

interface DiscountRequirementsCardProps {
  storePublicId: string;
  register: UseFormRegister<DiscountFormValues>;
  setValue: UseFormSetValue<DiscountFormValues>;
  watch: UseFormWatch<DiscountFormValues>;
  errors: FieldErrors<DiscountFormValues>;
}

export function DiscountRequirementsCard({
  storePublicId,
  register,
  setValue,
  watch,
  errors,
}: DiscountRequirementsCardProps) {
  const watchMinRequirement = watch("minimumRequirement") as DiscountMinRequirement;
  const { store } = useStore(storePublicId);
  const currencySymbol = getCurrencySymbol(store?.meta?.currency);

  return (
    <div className="rounded-2xl border border-border bg-card p-6 shadow-2xs space-y-4">
      {/* Heading matching screenshot */}
      <div className="flex items-center gap-2">
        <h2 className="text-base font-semibold text-foreground tracking-tight">
          Minimum purchase requirements
        </h2>
        <HelpCircle className="size-4 text-muted-foreground stroke-[1.75]" />
      </div>

      <RadioGroup
        value={watchMinRequirement}
        onValueChange={(val) =>
          setValue("minimumRequirement", val as DiscountMinRequirement)
        }
        className="space-y-3 pt-1"
      >
        {[
          { id: DISCOUNT_MIN_REQUIREMENT.NONE, label: "No minimum requirements" },
          { id: DISCOUNT_MIN_REQUIREMENT.MIN_PURCHASE_AMOUNT, label: "Minimum purchase amount" },
          { id: DISCOUNT_MIN_REQUIREMENT.MIN_TOTAL_ITEMS, label: "Minimum total items in order" },
        ].map((item) => {
          const selected = watchMinRequirement === item.id;
          return (
            <div key={item.id} className="space-y-3">
              <div className="flex items-center gap-3">
                <RadioGroupItem value={item.id} id={`req-${item.id}`} className="cursor-pointer" />
                <Label htmlFor={`req-${item.id}`} className="text-sm text-foreground/90 font-normal cursor-pointer">
                  {item.label}
                </Label>
              </div>

              {/* Conditional Input for Purchase Amount */}
              {item.id === DISCOUNT_MIN_REQUIREMENT.MIN_PURCHASE_AMOUNT && selected && (
                <div className="pl-7 pt-1">
                  <div className="relative max-w-xs">
                    <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm text-muted-foreground font-medium pointer-events-none">
                      {currencySymbol}
                    </span>
                    <Input
                      type="number"
                      step="any"
                      placeholder="0.00"
                      {...register("minimumPurchaseAmount")}
                      className={`pl-8 h-10 text-sm ${errors.minimumPurchaseAmount ? "border-destructive focus-visible:ring-destructive" : ""}`}
                    />
                  </div>
                  {errors.minimumPurchaseAmount && (
                    <p className="text-xs text-destructive font-medium mt-2">
                      {errors.minimumPurchaseAmount.message}
                    </p>
                  )}
                </div>
              )}

              {/* Conditional Input for Total Items */}
              {item.id === DISCOUNT_MIN_REQUIREMENT.MIN_TOTAL_ITEMS && selected && (
                <div className="pl-7 pt-1">
                  <Input
                    type="number"
                    placeholder="0"
                    {...register("minimumTotalItems")}
                    className={`h-10 text-sm max-w-xs ${errors.minimumTotalItems ? "border-destructive focus-visible:ring-destructive" : ""}`}
                  />
                  {errors.minimumTotalItems && (
                    <p className="text-xs text-destructive font-medium mt-2">
                      {errors.minimumTotalItems.message}
                    </p>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </RadioGroup>
    </div>
  );
}
