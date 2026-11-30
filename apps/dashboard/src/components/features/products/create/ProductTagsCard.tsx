"use client";

import React from "react";
import type { UseFormSetValue, UseFormWatch } from "react-hook-form";
import type { CreateProductFormValues } from "@/schemas/product.schema";
import { TagInput } from "@/components/features/tags/TagInput";
import { TAG_TYPE } from "@ordexe/shared/types/tag";

interface ProductTagsCardProps {
  storePublicId: string;
  setValue: UseFormSetValue<CreateProductFormValues>;
  watch: UseFormWatch<CreateProductFormValues>;
}

export function ProductTagsCard({ storePublicId, setValue, watch }: ProductTagsCardProps) {
  return (
    <div className="rounded-2xl border border-border bg-card p-6 shadow-2xs space-y-3">
      <h2 className="text-base font-semibold text-foreground tracking-tight">
        Tags
      </h2>
      <TagInput
        storePublicId={storePublicId}
        type={TAG_TYPE.PRODUCT}
        value={watch("tags") || []}
        onChange={(tags) => setValue("tags", tags, { shouldValidate: true })}
      />
    </div>
  );
}
