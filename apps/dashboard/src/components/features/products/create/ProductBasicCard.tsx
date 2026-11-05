"use client";

import React from "react";
import type {
  UseFormRegister,
  UseFormSetValue,
  UseFormWatch,
  FieldErrors,
} from "react-hook-form";
import type { CreateProductFormValues } from "@/schemas/product.schema";
import { PRODUCT_TYPE, type ProductType } from "@ordexe/shared/types/product";
import { Input } from "@ordexe/ui/components/input";
import { Label } from "@ordexe/ui/components/label";
import {
  NativeSelect,
  NativeSelectOption,
} from "@ordexe/ui/components/native-select";
import { ProductCategorySelect } from "./ProductCategorySelect";

interface ProductBasicCardProps {
  storePublicId?: string;
  register: UseFormRegister<CreateProductFormValues>;
  setValue: UseFormSetValue<CreateProductFormValues>;
  watch: UseFormWatch<CreateProductFormValues>;
  errors: FieldErrors<CreateProductFormValues>;
}

interface ProductTypeOption {
  value: ProductType;
  label: string;
}

const productTypes: ProductTypeOption[] = [
  { value: PRODUCT_TYPE.PHYSICAL, label: "Physical" },
  { value: PRODUCT_TYPE.DIGITAL, label: "Digital" },
  { value: PRODUCT_TYPE.SUBSCRIPTION, label: "Subscription" },
  { value: PRODUCT_TYPE.BOOKING, label: "Booking" },
  { value: PRODUCT_TYPE.OTHERS, label: "Others" },
];

export function ProductBasicCard({
  storePublicId = "",
  register,
  setValue,
  watch,
  errors,
}: ProductBasicCardProps) {
  const categoryIdValue = watch("categoryId");

  return (
    <div className="rounded-2xl border border-border bg-card p-6 shadow-2xs space-y-5">
      {/* Name */}
      <div className="space-y-2">
        <Label htmlFor="name" className="text-xs font-semibold text-foreground">
          Name <span className="text-destructive">*</span>
        </Label>
        <Input
          id="name"
          placeholder="e.g. Premium Leather Bag"
          {...register("name")}
        />
        {errors.name && (
          <p className="text-xs text-destructive font-medium">
            {errors.name.message}
          </p>
        )}
      </div>

      {/* Type */}
      <div className="space-y-2">
        <Label htmlFor="type" className="text-xs font-semibold text-foreground">
          Type
        </Label>
        <NativeSelect id="type" {...register("type")} className="w-full">
          {productTypes.map((type) => (
            <NativeSelectOption key={type.value} value={type.value}>
              {type.label}
            </NativeSelectOption>
          ))}
        </NativeSelect>
        {errors.type && (
          <p className="text-xs text-destructive font-medium">
            {errors.type.message}
          </p>
        )}
      </div>

      {/* Category Field (Extracted Component) */}
      <ProductCategorySelect
        storePublicId={storePublicId}
        value={
          watch("categoryIds") || (categoryIdValue ? [categoryIdValue] : [])
        }
        onValueChange={(val) =>
          setValue("categoryId", val, { shouldValidate: true })
        }
        onValuesChange={(vals) =>
          setValue("categoryIds", vals, { shouldValidate: true })
        }
        error={errors.categoryId?.message}
      />

      {/* SKU & Weight Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {/* SKU */}
        <div className="space-y-2">
          <Label
            htmlFor="sku"
            className="text-xs font-semibold text-foreground"
          >
            SKU
          </Label>
          <Input id="sku" {...register("sku")} placeholder="e.g. BAG-001" />
          {errors.sku && (
            <p className="text-xs text-destructive font-medium">
              {errors.sku.message}
            </p>
          )}
        </div>

        {/* Weight */}
        <div className="space-y-2">
          <Label
            htmlFor="weight"
            className="text-xs font-semibold text-foreground"
          >
            Weight
          </Label>
          <div className="relative">
            <Input
              id="weight"
              type="number"
              step="0.01"
              min="0"
              {...register("weight")}
              placeholder="0"
              className="pr-10"
            />
            <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-xs font-medium text-muted-foreground pointer-events-none">
              g
            </span>
          </div>
          {errors.weight && (
            <p className="text-xs text-destructive font-medium">
              {errors.weight.message}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
