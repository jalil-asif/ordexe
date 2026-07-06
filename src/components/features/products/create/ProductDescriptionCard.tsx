"use client";

import type {
  UseFormRegister,
  UseFormSetValue,
  UseFormWatch,
} from "react-hook-form";
import type { CreateProductFormValues } from "@/schemas/product.schema";
import { Textarea } from "@/components/ui/textarea";

interface ProductDescriptionCardProps {
  register: UseFormRegister<CreateProductFormValues>;
  setValue: UseFormSetValue<CreateProductFormValues>;
  watch: UseFormWatch<CreateProductFormValues>;
}

export function ProductDescriptionCard({
  register,
}: ProductDescriptionCardProps) {
  return (
    <div className="rounded-2xl border border-border bg-card p-6 shadow-2xs space-y-3">
      <div className="flex flex-col gap-0.5">
        <h2 className="text-base font-semibold text-foreground tracking-tight">
          Description
        </h2>
        <p className="text-xs text-muted-foreground">
          Decorate with{" "}
          <strong className="font-semibold text-foreground">**bold**</strong>{" "}
          <del className="text-muted-foreground">~~strike~~</del>{" "}
          <em className="italic text-foreground">_italic_</em>
        </p>
      </div>

      <div className="relative">
        <Textarea
          id="description"
          {...register("description")}
          placeholder="Enter detailed product description..."
          className="min-h-35 pb-12"
        />
      </div>
    </div>
  );
}
