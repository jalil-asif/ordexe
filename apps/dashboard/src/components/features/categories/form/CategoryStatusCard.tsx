"use client";

import React from "react";
import type { UseFormSetValue, UseFormWatch } from "react-hook-form";
import { Switch } from "@ordexe/ui/components/switch";
import { Label } from "@ordexe/ui/components/label";
import type { CategoryFormValues } from "./CategoryFormView";

interface CategoryStatusCardProps {
  setValue: UseFormSetValue<CategoryFormValues>;
  watch: UseFormWatch<CategoryFormValues>;
}

export function CategoryStatusCard({
  setValue,
  watch,
}: CategoryStatusCardProps) {
  const isActive = watch("isActive");

  return (
    <div className="flex items-center gap-3 py-1">
      <Switch
        id="cat-active"
        checked={isActive}
        onCheckedChange={(checked) => setValue("isActive", checked, { shouldDirty: true })}
        className="cursor-pointer"
      />
      <Label htmlFor="cat-active" className="text-sm font-medium text-foreground cursor-pointer">
        Active
      </Label>
    </div>
  );
}
