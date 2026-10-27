"use client";

import React from "react";
import type { UseFormSetValue, UseFormWatch } from "react-hook-form";
import { Switch } from "@ordexe/ui/components/switch";
import { Label } from "@ordexe/ui/components/label";
import type { DiscountFormValues } from "./DiscountFormView";

interface DiscountStatusCardProps {
  setValue: UseFormSetValue<DiscountFormValues>;
  watch: UseFormWatch<DiscountFormValues>;
}

export function DiscountStatusCard({
  setValue,
  watch,
}: DiscountStatusCardProps) {
  const isActive = watch("isActive");

  return (
    <div className="flex items-center gap-3 py-1">
      <Switch
        id="disc-active"
        checked={isActive}
        onCheckedChange={(checked) => setValue("isActive", checked)}
        className="cursor-pointer"
      />
      <Label htmlFor="disc-active" className="text-sm font-medium text-foreground cursor-pointer">
        Active
      </Label>
    </div>
  );
}
