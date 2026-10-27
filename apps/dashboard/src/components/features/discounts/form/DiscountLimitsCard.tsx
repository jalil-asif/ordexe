"use client";

import React from "react";
import type { UseFormRegister, UseFormSetValue, UseFormWatch } from "react-hook-form";
import { Switch } from "@ordexe/ui/components/switch";
import { Label } from "@ordexe/ui/components/label";
import { Input } from "@ordexe/ui/components/input";
import type { DiscountFormValues } from "./DiscountFormView";

interface DiscountLimitsCardProps {
  register: UseFormRegister<DiscountFormValues>;
  setValue: UseFormSetValue<DiscountFormValues>;
  watch: UseFormWatch<DiscountFormValues>;
}

export function DiscountLimitsCard({
  register,
  setValue,
  watch,
}: DiscountLimitsCardProps) {
  const watchLimitTotalUses = watch("limitTotalUses");
  const watchLimitPerCustomer = watch("limitPerCustomer");

  return (
    <div className="rounded-2xl border border-border bg-card p-6 shadow-2xs space-y-4">
      <h2 className="text-base font-semibold text-foreground tracking-tight">
        Maximum discount uses
      </h2>

      <div className="space-y-4 pt-1">
        {/* Total Redemption Limit */}
        <div className="space-y-2.5">
          <div className="flex items-center gap-3">
            <Switch
              id="disc-limit-total"
              checked={watchLimitTotalUses}
              onCheckedChange={(val) => setValue("limitTotalUses", val)}
              className="cursor-pointer"
            />
            <Label htmlFor="disc-limit-total" className="text-sm font-medium text-foreground cursor-pointer">
              Limit total redemptions
            </Label>
          </div>

          {watchLimitTotalUses && (
            <div className="pl-11 pt-1">
              <Input
                type="number"
                placeholder="0"
                {...register("maxTotalUses")}
                className="h-10 text-sm max-w-xs"
              />
            </div>
          )}
        </div>

        {/* Per-Customer Limit */}
        <div className="space-y-2.5 pt-2 border-t border-border/40">
          <div className="flex items-center gap-3">
            <Switch
              id="disc-limit-customer"
              checked={watchLimitPerCustomer}
              onCheckedChange={(val) => setValue("limitPerCustomer", val)}
              className="cursor-pointer"
            />
            <Label htmlFor="disc-limit-customer" className="text-sm font-medium text-foreground cursor-pointer">
              Limit per customer
            </Label>
          </div>

          {watchLimitPerCustomer && (
            <div className="pl-11 pt-1">
              <Input
                type="number"
                placeholder="0"
                {...register("maxUsesPerCustomer")}
                className="h-10 text-sm max-w-xs"
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
