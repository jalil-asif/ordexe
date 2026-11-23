"use client";

import React from "react";
import type {
  UseFormRegister,
  FieldErrors,
  UseFormWatch,
  UseFormSetValue,
} from "react-hook-form";
import { Input } from "@ordexe/ui/components/input";
import { Label } from "@ordexe/ui/components/label";
import { Textarea } from "@ordexe/ui/components/textarea";
import { ImageDropzone } from "@/components/common/ImageDropzone";
import type { CategoryFormValues } from "./CategoryFormView";

interface CategoryBasicCardProps {
  storePublicId: string;
  isEditing?: boolean;
  register: UseFormRegister<CategoryFormValues>;
  errors: FieldErrors<CategoryFormValues>;
  watch: UseFormWatch<CategoryFormValues>;
  setValue: UseFormSetValue<CategoryFormValues>;
}

export function CategoryBasicCard({
  storePublicId,
  register,
  errors,
  watch,
  setValue,
}: CategoryBasicCardProps) {
  const imageValue = watch("image");

  return (
    <div className="rounded-2xl border border-border bg-card p-6 shadow-2xs space-y-5">
      {/* Category Name Field */}
      <div className="space-y-2">
        <Label
          htmlFor="name"
          className="text-sm font-medium text-foreground"
        >
          Title <span className="text-destructive">*</span>
        </Label>
        <Input
          id="name"
          placeholder="e.g. Summer Apparel, Electronics"
          {...register("name")}
          className={`h-10 text-sm ${
            errors.name
              ? "border-destructive focus-visible:ring-destructive"
              : ""
          }`}
        />
        {errors.name && (
          <p className="text-xs text-destructive font-medium">
            {errors.name.message}
          </p>
        )}
      </div>

      {/* Description Field */}
      <div className="space-y-2">
        <Label
          htmlFor="description"
          className="text-sm font-medium text-foreground"
        >
          Description
        </Label>
        <Textarea
          id="description"
          placeholder="Optional summary or intro for this category collection on your storefront..."
          rows={3}
          {...register("description")}
          className="text-sm resize-none"
        />
      </div>

      {/* Category Image Dropzone */}
      <div className="pt-1">
        <ImageDropzone
          storePublicId={storePublicId}
          folder="categories"
          label="Image"
          caption="Category thumbnail"
          value={imageValue}
          onChange={(url) => setValue("image", url, { shouldDirty: true })}
        />
      </div>
    </div>
  );
}
