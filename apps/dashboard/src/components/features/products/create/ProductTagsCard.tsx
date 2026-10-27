"use client";

import React, { useState } from "react";
import type { UseFormSetValue, UseFormWatch } from "react-hook-form";
import type { CreateProductFormValues } from "@/schemas/product.schema";
import { X } from "lucide-react";
import { Input } from "@ordexe/ui/components/input";
import { Badge } from "@ordexe/ui/components/badge";

interface ProductTagsCardProps {
  setValue: UseFormSetValue<CreateProductFormValues>;
  watch: UseFormWatch<CreateProductFormValues>;
}

export function ProductTagsCard({ setValue, watch }: ProductTagsCardProps) {
  const tags = watch("tags") || [];
  const [tagInput, setTagInput] = useState("");

  const handleAddTag = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" || e.key === ",") {
      e.preventDefault();
      const val = tagInput.trim().replace(/^,+|,+$/g, "");
      if (val && !tags.includes(val)) {
        setValue("tags", [...tags, val], { shouldValidate: true });
        setTagInput("");
      }
    }
  };

  const removeTag = (tagToRemove: string) => {
    setValue(
      "tags",
      tags.filter((t) => t !== tagToRemove),
      { shouldValidate: true },
    );
  };

  return (
    <div className="rounded-2xl border border-border bg-card p-6 shadow-2xs space-y-3">
      <h2 className="text-base font-semibold text-foreground tracking-tight">
        Tags
      </h2>
      <Input
        placeholder="Type tag and press Enter..."
        value={tagInput}
        onChange={(e) => setTagInput(e.target.value)}
        onKeyDown={handleAddTag}
      />
      {tags.length > 0 && (
        <div className="flex flex-wrap gap-1.5 pt-1">
          {tags.map((tag, idx) => (
            <Badge
              key={idx}
              variant="secondary"
              className="gap-1 px-2.5 py-1 text-xs font-medium rounded-lg bg-muted hover:bg-muted/80 text-foreground"
            >
              <span>{tag}</span>
              <button
                type="button"
                onClick={() => removeTag(tag)}
                className="text-muted-foreground hover:text-destructive cursor-pointer ml-0.5"
                aria-label={`Remove tag ${tag}`}
              >
                <X className="size-3" />
              </button>
            </Badge>
          ))}
        </div>
      )}
    </div>
  );
}
