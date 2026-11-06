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
  const displayEstimated = watch("displayAsEstimatedPrice");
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
          {/* Cost Per Item */}
          <div className="space-y-2">
            <Label
              htmlFor="costPerItem"
              className="text-xs font-semibold text-foreground"
            >
              Cost per item
            </Label>
            <div className="relative max-w-xs">
              <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm font-semibold text-muted-foreground pointer-events-none">
                {currencySymbol}
              </span>
              <Input
                id="costPerItem"
                type="number"
                step="0.01"
                min="0"
                {...register("costPerItem")}
                placeholder="0"
                className="pl-8"
              />
            </div>
            {errors.costPerItem && (
              <p className="text-xs text-destructive font-medium">
                {errors.costPerItem.message}
              </p>
            )}
          </div>

          {/* Display as estimated price */}
          <div className="flex items-center space-x-3 pt-1">
            <Checkbox
              id="displayAsEstimatedPrice"
              checked={displayEstimated}
              onCheckedChange={(checked) =>
                setValue("displayAsEstimatedPrice", Boolean(checked), {
                  shouldValidate: true,
                })
              }
            />
            <Label
              htmlFor="displayAsEstimatedPrice"
              className="text-xs font-medium text-foreground cursor-pointer"
            >
              Display as estimated price
            </Label>
          </div>
        </CollapsibleContent>
      </Collapsible>
    </div>
  );
}
