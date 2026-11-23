"use client";

import React, { useState } from "react";
import type {
  UseFormRegister,
  UseFormSetValue,
  UseFormWatch,
  FieldErrors,
} from "react-hook-form";
import type { CreateProductFormValues } from "@/schemas/product.schema";
import { ChevronDown, ChevronUp } from "lucide-react";
import { Input } from "@ordexe/ui/components/input";
import { Label } from "@ordexe/ui/components/label";
import { Checkbox } from "@ordexe/ui/components/checkbox";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@ordexe/ui/components/select";
import { PRODUCT_UNITS, type ProductUnit } from "@ordexe/shared/types/product";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@ordexe/ui/components/collapsible";
import { useStore } from "@/hooks/use-stores";
import { getCurrencySymbol } from "@ordexe/shared/lib/format";

interface ProductPricingCardProps {
  storePublicId: string;
  register: UseFormRegister<CreateProductFormValues>;
  setValue: UseFormSetValue<CreateProductFormValues>;
  watch: UseFormWatch<CreateProductFormValues>;
  errors: FieldErrors<CreateProductFormValues>;
}

export function ProductPricingCard({
  storePublicId,
  register,
  setValue,
  watch,
  errors,
}: ProductPricingCardProps) {
  const [isOpen, setIsOpen] = useState(false);
  const costPerItem = watch("costPerItem");
  const unit = watch("unit");
  const [showCost, setShowCost] = useState(false);
  const [showUnit, setShowUnit] = useState(false);
  // The edit form fills in saved values after mount: tick the boxes then.
  if (costPerItem != null && !showCost) setShowCost(true);
  if (unit && !showUnit) setShowUnit(true);
  const { store } = useStore(storePublicId);
  const currencySymbol = getCurrencySymbol(store?.meta?.currency);

  return (
    <div className="rounded-2xl border border-border bg-card p-6 shadow-2xs space-y-5">
      <h2 className="text-base font-semibold text-foreground tracking-tight">
        Pricing
      </h2>

      {/* Price & Original Price Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {/* Price */}
        <div className="space-y-2">
          <Label htmlFor="price" className="text-xs font-semibold text-foreground">
            Price
          </Label>
          <div className="relative">
            <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm font-semibold text-muted-foreground pointer-events-none">
              {currencySymbol}
            </span>
            <Input
              id="price"
              type="number"
              step="0.01"
              min="0"
              {...register("price")}
              placeholder="0"
              className="pl-8"
            />
          </div>
          {errors.price && (
            <p className="text-xs text-destructive font-medium">
              {errors.price.message}
            </p>
          )}
        </div>

        {/* Original Price */}
        <div className="space-y-2">
          <Label
            htmlFor="originalPrice"
            className="text-xs font-semibold text-foreground"
          >
            Original price
          </Label>
          <div className="relative">
            <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm font-semibold text-muted-foreground pointer-events-none">
              {currencySymbol}
            </span>
            <Input
              id="originalPrice"
              type="number"
              step="0.01"
              min="0"
              {...register("originalPrice")}
              placeholder="0"
              className="pl-8"
            />
          </div>
          {errors.originalPrice && (
            <p className="text-xs text-destructive font-medium">
              {errors.originalPrice.message}
            </p>
          )}
        </div>
      </div>

      {/* Show More Collapsible */}
      <Collapsible open={isOpen} onOpenChange={setIsOpen} className="space-y-4 pt-1">
        <div className="flex justify-center">
          <CollapsibleTrigger asChild>
            <button
              type="button"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-foreground/80 hover:text-foreground cursor-pointer py-1 px-3 rounded-lg hover:bg-muted/50 transition-colors"
            >
              <span>{isOpen ? "Show less" : "Show more"}</span>
              {isOpen ? (
                <ChevronUp className="size-3.5 opacity-70" />
              ) : (
                <ChevronDown className="size-3.5 opacity-70" />
              )}
            </button>
          </CollapsibleTrigger>
        </div>

        <CollapsibleContent className="space-y-5 pt-2 border-t border-border/60 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0">
          {/* Cost per item: the merchant's own cost, for reports; shoppers never see it */}
          <div className="space-y-3">
            <div className="flex items-center space-x-3">
              <Checkbox
                id="costPerItemToggle"
                checked={showCost}
                onCheckedChange={(checked) => {
                  setShowCost(Boolean(checked));
                  if (!checked) {
                    setValue("costPerItem", null, { shouldValidate: true });
                  }
                }}
              />
              <Label
                htmlFor="costPerItemToggle"
                className="text-xs font-medium text-foreground cursor-pointer"
              >
                Cost per item
              </Label>
            </div>
            {showCost && (
              <div className="pl-7 space-y-2 animate-in fade-in-50">
                <div className="relative max-w-xs">
                  <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm font-semibold text-muted-foreground pointer-events-none">
                    {currencySymbol}
                  </span>
                  <Input
                    id="costPerItem"
                    type="number"
                    step="0.01"
                    min="0"
                    // Blank is no cost (null), not a cost of 0.
                    {...register("costPerItem", {
                      setValueAs: (value) =>
                        value === "" || value === null ? null : Number(value),
                    })}
                    placeholder="0"
                    className="pl-8"
                  />
                </div>
                <p className="text-xs text-muted-foreground">
                  For your reports only; customers never see it.
                </p>
                {errors.costPerItem && (
                  <p className="text-xs text-destructive font-medium">
                    {errors.costPerItem.message}
                  </p>
                )}
              </div>
            )}
          </div>

          {/* Price per unit: what the price buys, e.g. a bundle of 2 pcs */}
          <div className="space-y-3">
            <div className="flex items-center space-x-3">
              <Checkbox
                id="pricePerUnit"
                checked={showUnit}
                onCheckedChange={(checked) => {
                  setShowUnit(Boolean(checked));
                  setValue("unitValue", checked ? 1 : null, { shouldValidate: true });
                  setValue("unit", checked ? "pcs" : null, { shouldValidate: true });
                }}
              />
              <Label
                htmlFor="pricePerUnit"
                className="text-xs font-medium text-foreground cursor-pointer"
              >
                Price per unit
              </Label>
            </div>
            {showUnit && (
              <div className="grid grid-cols-2 gap-4 pl-7 animate-in fade-in-50">
                <div className="space-y-2">
                  <Label
                    htmlFor="unitValue"
                    className="text-xs font-semibold text-foreground"
                  >
                    Unit value
                  </Label>
                  <Input
                    id="unitValue"
                    type="number"
                    step="0.01"
                    min="0"
                    {...register("unitValue")}
                    placeholder="1"
                  />
                  {errors.unitValue && (
                    <p className="text-xs text-destructive font-medium">
                      {errors.unitValue.message}
                    </p>
                  )}
                </div>
                <div className="space-y-2">
                  <Label className="text-xs font-semibold text-foreground">
                    Unit
                  </Label>
                  <Select
                    value={unit ?? undefined}
                    onValueChange={(value) =>
                      setValue("unit", value as ProductUnit, { shouldValidate: true })
                    }
                  >
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder="Select unit" />
                    </SelectTrigger>
                    <SelectContent>
                      {PRODUCT_UNITS.map((option) => (
                        <SelectItem key={option} value={option}>
                          {option.toUpperCase()}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
            )}
          </div>

        </CollapsibleContent>
      </Collapsible>
    </div>
  );
}
