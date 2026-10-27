"use client";

import type { UseFormSetValue, UseFormWatch } from "react-hook-form";
import type { CreateProductFormValues } from "@/schemas/product.schema";
import { RichTextEditor } from "@/components/ui/rich-text-editor";

interface ProductDescriptionCardProps {
  setValue: UseFormSetValue<CreateProductFormValues>;
  watch: UseFormWatch<CreateProductFormValues>;
}

export function ProductDescriptionCard({
  setValue,
  watch,
}: ProductDescriptionCardProps) {
  const description = watch("description") ?? "";

  return (
    <div className="rounded-2xl border border-border bg-card p-6 shadow-2xs space-y-3">
      <div className="flex flex-col gap-0.5">
        <h2 className="text-base font-semibold text-foreground tracking-tight">
          Description
        </h2>
      </div>

      <RichTextEditor
        id="description"
        value={description}
        onChange={(html) =>
          setValue("description", html, { shouldDirty: true })
        }
        placeholder="Describe materials"
      />
    </div>
  );
}
