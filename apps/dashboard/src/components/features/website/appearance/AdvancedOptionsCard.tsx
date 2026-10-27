"use client";

import { useFormContext, useWatch } from "react-hook-form";
import { SlidersHorizontal } from "lucide-react";
import { Label } from "@ordexe/ui/components/label";
import { Switch } from "@ordexe/ui/components/switch";
import type { StoreAppearance } from "@ordexe/shared/types/storefront";
import { DesignCard } from "../shared/DesignCard";

export function AdvancedOptionsCard() {
  const { control, setValue } = useFormContext<StoreAppearance>();
  const showCategories = useWatch({ control, name: "showCategories" }) ?? true;

  return (
    <DesignCard
      title="Advanced Options"
      description="Configure navigation layout and interactive features for your storefront."
      icon={<SlidersHorizontal className="size-4 text-primary" />}
    >
      <div className="flex items-center justify-between gap-4 py-1">
        <div>
          <Label
            htmlFor="show-categories"
            className="text-sm font-semibold text-foreground block cursor-pointer"
          >
            Show Category Navigation Tabs
          </Label>
          <p className="text-xs text-muted-foreground mt-0.5">
            Enable or disable category filter tabs on top of your storefront
            navigation bar.
          </p>
        </div>
        <Switch
          id="show-categories"
          checked={showCategories}
          onCheckedChange={(checked) =>
            setValue("showCategories", checked, { shouldDirty: true })
          }
        />
      </div>
    </DesignCard>
  );
}
