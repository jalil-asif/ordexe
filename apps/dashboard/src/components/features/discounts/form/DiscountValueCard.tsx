"use client";

import React, { useState } from "react";
import type { UseFormRegister, UseFormSetValue, UseFormWatch, FieldErrors } from "react-hook-form";
import { Check } from "lucide-react";
import { Input } from "@ordexe/ui/components/input";
import { Label } from "@ordexe/ui/components/label";
import { RadioGroup, RadioGroupItem } from "@ordexe/ui/components/radio-group";
import { useProducts } from "@/hooks/use-products";
import { useCategories } from "@/hooks/use-categories";
import type { DiscountFormValues } from "./DiscountFormView";
import {
  DISCOUNT_TYPE,
  DISCOUNT_VALUE_TYPE,
  DISCOUNT_APPLIES_TO,
  type DiscountAppliesTo,
} from "@/types/discount";
import { useStore } from "@/hooks/use-stores";
import { getCurrencySymbol } from "@ordexe/shared/lib/format";

interface DiscountValueCardProps {
  storePublicId: string;
  register: UseFormRegister<DiscountFormValues>;
  setValue: UseFormSetValue<DiscountFormValues>;
  watch: UseFormWatch<DiscountFormValues>;
  errors: FieldErrors<DiscountFormValues>;
}

export function DiscountValueCard({
  storePublicId,
  register,
  setValue,
  watch,
  errors,
}: DiscountValueCardProps) {
  const watchType = watch("type");
  const watchValueType = watch("valueType");
  const watchAppliesTo = watch("appliesTo") as DiscountAppliesTo;
  const watchProductIds = watch("productIds") || [];
  const watchCategoryIds = watch("categoryIds") || [];

  const [searchQuery, setSearchQuery] = useState("");

  const { products, isLoading: isLoadingProducts } = useProducts(storePublicId, {
    limit: 100,
  });
  const { categories, isLoading: isLoadingCategories } = useCategories(storePublicId);
  const { store } = useStore(storePublicId);
  const currencySymbol = getCurrencySymbol(store?.meta?.currency);

  const toggleProduct = (productId: string) => {
    if (watchProductIds.includes(productId)) {
      setValue(
        "productIds",
        watchProductIds.filter((id) => id !== productId)
      );
    } else {
      setValue("productIds", [...watchProductIds, productId]);
    }
  };

  const toggleCategory = (categoryId: string) => {
    if (watchCategoryIds.includes(categoryId)) {
      setValue(
        "categoryIds",
        watchCategoryIds.filter((id) => id !== categoryId)
      );
    } else {
      setValue("categoryIds", [...watchCategoryIds, categoryId]);
    }
  };

  const filteredProducts = products.filter(
    (p) =>
      p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.sku?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const filteredCategories = categories.filter((c) =>
    c.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="rounded-2xl border border-border bg-card p-6 shadow-2xs space-y-6">
      {/* Value Heading & Inputs (Hidden only if FREE_DELIVERY) */}
      {watchType !== DISCOUNT_TYPE.FREE_DELIVERY && (
        <div className="space-y-4">
          <h2 className="text-base font-semibold text-foreground tracking-tight">
            Value
          </h2>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            {/* Value Type Pill Selector */}
            <div className="grid grid-cols-2 p-1 bg-muted/60 rounded-xl border border-border/40 shrink-0">
              <button
                type="button"
                onClick={() => setValue("valueType", DISCOUNT_VALUE_TYPE.PERCENTAGE)}
                className={`py-1.5 px-3 text-xs font-semibold rounded-lg transition-all cursor-pointer ${
                  watchValueType === DISCOUNT_VALUE_TYPE.PERCENTAGE
                    ? "bg-background text-foreground shadow-2xs"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                Percentage
              </button>
              <button
                type="button"
                onClick={() => setValue("valueType", DISCOUNT_VALUE_TYPE.FIXED_AMOUNT)}
                className={`py-1.5 px-3 text-xs font-semibold rounded-lg transition-all cursor-pointer ${
                  watchValueType === DISCOUNT_VALUE_TYPE.FIXED_AMOUNT
                    ? "bg-background text-foreground shadow-2xs"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                Fixed amount
              </button>
            </div>

            {/* Value Amount Input with Prefix */}
            <div className="relative flex-1">
              <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm text-muted-foreground font-medium pointer-events-none">
                {watchValueType === DISCOUNT_VALUE_TYPE.PERCENTAGE ? "%" : currencySymbol}
              </span>
              <Input
                type="number"
                step="any"
                placeholder="0"
                {...register("value")}
                className={`pl-8 h-10 text-sm ${
                  errors.value
                    ? "border-destructive focus-visible:ring-destructive"
                    : ""
                }`}
              />
            </div>
          </div>
          {errors.value && (
            <p className="text-xs text-destructive font-medium">
              {errors.value.message}
            </p>
          )}
        </div>
      )}

      {/* Applies to Section */}
      <div className={`space-y-3 ${watchType !== DISCOUNT_TYPE.FREE_DELIVERY ? "pt-2" : ""}`}>
        <Label className="text-sm font-medium text-foreground">
          Applies to <span className="text-destructive">*</span>
        </Label>
        <RadioGroup
          value={watchAppliesTo}
          onValueChange={(val) => {
            setValue("appliesTo", val as DiscountAppliesTo);
            setSearchQuery("");
          }}
          className="space-y-3 pt-1"
        >
          {[
            { id: DISCOUNT_APPLIES_TO.ORDERS, label: "Orders" },
            { id: DISCOUNT_APPLIES_TO.SPECIFIC_PRODUCTS, label: "Specific products" },
            { id: DISCOUNT_APPLIES_TO.SPECIFIC_CATEGORIES, label: "Specific categories" },
          ].map((item) => (
            <div key={item.id} className="flex items-center gap-3">
              <RadioGroupItem value={item.id} id={`applies-${item.id}`} className="cursor-pointer" />
              <Label htmlFor={`applies-${item.id}`} className="text-sm text-foreground/90 font-normal cursor-pointer">
                {item.label}
              </Label>
            </div>
          ))}
        </RadioGroup>

        {/* Product Selector Box */}
        {watchAppliesTo === DISCOUNT_APPLIES_TO.SPECIFIC_PRODUCTS && (
          <div className="space-y-3 pt-3 pl-8">
            <div className="flex items-center justify-between">
              <span className="text-xs text-muted-foreground font-medium">
                {watchProductIds.length} product(s) selected
              </span>
              {watchProductIds.length && (
                <button
                  type="button"
                  onClick={() => setValue("productIds", [])}
                  className="text-xs text-primary hover:underline font-medium cursor-pointer"
                >
                  Clear all
                </button>
              )}
            </div>
            <Input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search products..."
              className="h-9 text-xs"
            />
            <div className="max-h-52 overflow-y-auto rounded-xl border border-border/60 divide-y divide-border/60 bg-muted/10">
              {isLoadingProducts ? (
                <div className="p-4 text-center text-xs text-muted-foreground">
                  Loading products...
                </div>
              ) : filteredProducts.length === 0 ? (
                <div className="p-4 text-center text-xs text-muted-foreground">
                  No matching products found.
                </div>
              ) : (
                filteredProducts.map((prod) => {
                  const selected = watchProductIds.includes(prod.publicId);
                  return (
                    <div
                      key={prod.id}
                      onClick={() => toggleProduct(prod.publicId)}
                      className={`flex items-center justify-between p-2.5 text-xs transition-colors cursor-pointer ${
                        selected
                          ? "bg-primary/10 text-foreground font-medium"
                          : "hover:bg-muted/30 text-muted-foreground"
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div
                          className={`size-4 rounded flex items-center justify-center border shrink-0 ${
                            selected
                              ? "bg-primary border-primary text-primary-foreground"
                              : "border-border bg-background"
                          }`}
                        >
                          {selected && <Check className="size-3 stroke-[3]" />}
                        </div>
                        <span className="truncate text-foreground">{prod.name}</span>
                      </div>
                      <span className="font-semibold text-foreground ml-2 shrink-0">
                        {currencySymbol}{Number(prod.price).toFixed(2)}
                      </span>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        )}

        {/* Category Selector Box */}
        {watchAppliesTo === DISCOUNT_APPLIES_TO.SPECIFIC_CATEGORIES && (
          <div className="space-y-3 pt-3 pl-8">
            <div className="flex items-center justify-between">
              <span className="text-xs text-muted-foreground font-medium">
                {watchCategoryIds.length} category(s) selected
              </span>
              {watchCategoryIds.length && (
                <button
                  type="button"
                  onClick={() => setValue("categoryIds", [])}
                  className="text-xs text-primary hover:underline font-medium cursor-pointer"
                >
                  Clear all
                </button>
              )}
            </div>
            <Input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search categories..."
              className="h-9 text-xs"
            />
            <div className="max-h-52 overflow-y-auto rounded-xl border border-border/60 divide-y divide-border/60 bg-muted/10">
              {isLoadingCategories ? (
                <div className="p-4 text-center text-xs text-muted-foreground">
                  Loading categories...
                </div>
              ) : filteredCategories.length === 0 ? (
                <div className="p-4 text-center text-xs text-muted-foreground">
                  No matching categories found.
                </div>
              ) : (
                filteredCategories.map((cat) => {
                  const selected = watchCategoryIds.includes(cat.publicId);
                  return (
                    <div
                      key={cat.id}
                      onClick={() => toggleCategory(cat.publicId)}
                      className={`flex items-center justify-between p-2.5 text-xs transition-colors cursor-pointer ${
                        selected
                          ? "bg-primary/10 text-foreground font-medium"
                          : "hover:bg-muted/30 text-muted-foreground"
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div
                          className={`size-4 rounded flex items-center justify-center border shrink-0 ${
                            selected
                              ? "bg-primary border-primary text-primary-foreground"
                              : "border-border bg-background"
                          }`}
                        >
                          {selected && <Check className="size-3 stroke-[3]" />}
                        </div>
                        <span className="truncate text-foreground">{cat.name}</span>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
