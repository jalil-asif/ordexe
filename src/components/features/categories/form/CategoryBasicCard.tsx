"use client";

import React from "react";
import type {
  UseFormRegister,
  FieldErrors,
  UseFormWatch,
  UseFormSetValue,
} from "react-hook-form";
import { FolderTree } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { CategoryImageDropzone } from "./CategoryImageDropzone";
import type { CategoryFormValues } from "./CategoryFormView";

interface CategoryBasicCardProps {
  storeId: string;
  register: UseFormRegister<CategoryFormValues>;
  errors: FieldErrors<CategoryFormValues>;
  watch: UseFormWatch<CategoryFormValues>;
  setValue: UseFormSetValue<CategoryFormValues>;
}

export function CategoryBasicCard({
  storeId,
  register,
  errors,
  watch,
  setValue,
}: CategoryBasicCardProps) {
  const imageValue = watch("image");
  const isActiveValue = watch("isActive");

  return (
    <div className="rounded-2xl border border-border bg-card shadow-xs p-6 space-y-6">
      <div className="flex items-center gap-2.5 border-b border-border/60 pb-4">
        <div className="size-8 rounded-lg bg-primary/10 text-primary flex items-center justify-center">
          <FolderTree className="size-4 stroke-[2.2]" />
        </div>
        <div>
          <h3 className="text-base font-heading font-semibold text-foreground">
            Basic Information
          </h3>
          <p className="text-xs text-muted-foreground">
            Category name, description, and storefront status.
          </p>
        </div>
      </div>

      <div className="space-y-2">
        <Label
          htmlFor="name"
          className="text-xs font-semibold uppercase tracking-wider"
        >
          Category Name <span className="text-destructive">*</span>
        </Label>
        <Input
          id="name"
          placeholder="e.g. Summer Apparel, Electronics"
          {...register("name")}
          className={`h-9 text-xs max-w-md ${
            errors.name
              ? "border-destructive focus-visible:ring-destructive"
              : ""
          }`}
        />
        {errors.name && (
          <p className="text-[11px] text-destructive font-medium">
            {errors.name.message}
          </p>
        )}
      </div>

      {/* Description */}
      <div className="space-y-2">
        <Label
          htmlFor="description"
          className="text-xs font-semibold uppercase tracking-wider"
        >
          Description
        </Label>
        <Textarea
          id="description"
          placeholder="Optional summary or intro for this category collection on your storefront..."
          rows={3}
          {...register("description")}
          className="text-xs resize-none"
        />
      </div>

      {/* Category Image Upload Dropzone */}
      <div className="pt-2 border-t border-border/60">
        <CategoryImageDropzone
          storeId={storeId}
          value={imageValue}
          onChange={(url) => setValue("image", url, { shouldDirty: true })}
        />
      </div>

      {/* Status Switch */}
      <div className="pt-4 border-t border-border/60 flex items-center justify-between gap-4 bg-muted/30 p-4 rounded-xl border">
        <div className="space-y-0.5">
          <Label
            htmlFor="isActive"
            className="text-xs font-semibold text-foreground cursor-pointer"
          >
            Active Storefront Status
          </Label>
          <p className="text-xs text-muted-foreground max-w-lg">
            When inactive, this category and its products/sections are hidden
            from public shoppers on your storefront, but stay preserved in your
            admin and storefront section builder.
          </p>
        </div>
        <Switch
          id="isActive"
          checked={isActiveValue}
          onCheckedChange={(checked) =>
            setValue("isActive", checked, { shouldDirty: true })
          }
        />
      </div>
    </div>
  );
}
