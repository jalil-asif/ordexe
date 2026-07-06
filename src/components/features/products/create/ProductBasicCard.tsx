"use client";

import React from "react";
import type {
  UseFormRegister,
  UseFormSetValue,
  UseFormWatch,
  FieldErrors,
} from "react-hook-form";
import type { CreateProductFormValues } from "@/schemas/product.schema";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface ProductBasicCardProps {
  register: UseFormRegister<CreateProductFormValues>;
  setValue: UseFormSetValue<CreateProductFormValues>;
  watch: UseFormWatch<CreateProductFormValues>;
  errors: FieldErrors<CreateProductFormValues>;
}

export function ProductBasicCard({
  register,
  setValue,
  watch,
  errors,
}: ProductBasicCardProps) {
  const typeValue = watch("type");
  const nameValue = watch("name");

  const handleNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setValue("name", val, { shouldValidate: true });
  };

  return (
    <div className="rounded-2xl border border-border bg-card p-6 shadow-2xs space-y-5">
      {/* Name */}
      <div className="space-y-2">
        <Label htmlFor="name" className="text-xs font-semibold text-foreground">
          Name <span className="text-destructive">*</span>
        </Label>
        <Input
          id="name"
          placeholder="Name"
          value={nameValue || ""}
          onChange={handleNameChange}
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
        <Select
          value={typeValue}
          onValueChange={(val: "PHYSICAL" | "DIGITAL") =>
            setValue("type", val, { shouldValidate: true })
          }
        >
          <SelectTrigger className="w-full">
            <SelectValue placeholder="Select type" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="PHYSICAL">
              Physical
            </SelectItem>
            <SelectItem value="DIGITAL">
              Digital
            </SelectItem>
          </SelectContent>
        </Select>
        {errors.type && (
          <p className="text-xs text-destructive font-medium">
            {errors.type.message}
          </p>
        )}
      </div>

      {/* Category */}
      <div className="space-y-2">
        <Label
          htmlFor="categoryId"
          className="text-xs font-semibold text-foreground"
        >
          Category <span className="text-destructive">*</span>
        </Label>
        <Input
          id="categoryId"
          {...register("categoryId")}
          placeholder="Search or create category"
        />
        {errors.categoryId && (
          <p className="text-xs text-destructive font-medium">
            {errors.categoryId.message}
          </p>
        )}
      </div>

      {/* SKU & Weight Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {/* SKU */}
        <div className="space-y-2">
          <Label htmlFor="sku" className="text-xs font-semibold text-foreground">
            SKU
          </Label>
          <Input
            id="sku"
            {...register("sku")}
            placeholder="SKU"
          />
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
