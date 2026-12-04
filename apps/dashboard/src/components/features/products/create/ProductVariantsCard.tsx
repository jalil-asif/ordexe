"use client";

import React, { useState } from "react";
import type { UseFormSetValue, UseFormWatch } from "react-hook-form";
import type { CreateProductFormValues } from "@/schemas/product.schema";
import { Plus, Trash2, ChevronDown, ChevronUp } from "lucide-react";
import { Button } from "@ordexe/ui/components/button";
import { Input } from "@ordexe/ui/components/input";
import { Label } from "@ordexe/ui/components/label";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@ordexe/ui/components/collapsible";
import { toast } from "sonner";
import { useStore } from "@/hooks/use-stores";
import { useFeatureEnabled } from "@/hooks/use-billing";
import { PlanLockedButton } from "@/components/features/billing/PlanLockedButton";
import { ImageDropzone } from "@/components/common/ImageDropzone";
import { getCurrencySymbol } from "@ordexe/shared/lib/format";

interface ProductVariantsCardProps {
  storePublicId: string;
  setValue: UseFormSetValue<CreateProductFormValues>;
  watch: UseFormWatch<CreateProductFormValues>;
}

export function ProductVariantsCard({
  storePublicId,
  setValue,
  watch,
}: ProductVariantsCardProps) {
  const variants = watch("variants") || [];
  const [openStates, setOpenStates] = useState<Record<number, boolean>>({});
  const { store } = useStore(storePublicId);
  const currencySymbol = getCurrencySymbol(store?.meta?.currency);
  const variantImagesOn = useFeatureEnabled(storePublicId, "variant-images");

  const toggleOpen = (idx: number) => {
    setOpenStates((prev) => ({ ...prev, [idx]: !prev[idx] }));
  };

  const addVariant = () => {
    setValue(
      "variants",
      [
        ...variants,
        {
          name: "",
          price: 0,
          originalPrice: undefined,
          sku: "",
          weight: undefined,
          stock: null,
          image: null,
        },
      ],
      { shouldValidate: true }
    );
  };

  const updateVariant = (index: number, field: string, val: unknown) => {
    const updated = [...variants];
    updated[index] = { ...updated[index], [field]: val };
    setValue("variants", updated, { shouldValidate: true });
  };

  // An upload ends later: take the variants as they are by then.
  const setVariantImage = (index: number, url: string) => {
    const current = watch("variants") || [];
    setValue(
      "variants",
      current.map((v, i) => (i === index ? { ...v, image: url || null } : v)),
      { shouldValidate: true }
    );
  };

  const removeVariant = (index: number) => {
    const updated = variants.filter((_, i) => i !== index);
    setValue("variants", updated, { shouldValidate: true });
  };

  const handleChangeSequence = () => {
    if (variants.length <= 1) {
      toast.info("Add multiple variants to change sequence.");
      return;
    }
    // Reverse sequence as a simple sequence toggle demo
    setValue("variants", [...variants].reverse(), { shouldValidate: true });
    toast.success("Variant sequence updated!");
  };

  return (
    <div className="rounded-2xl border border-border bg-card p-6 shadow-2xs space-y-5">
      <h2 className="text-base font-semibold text-foreground tracking-tight">
        Variants
      </h2>

      {/* Variants List */}
      {variants.length ? (
        <div className="space-y-4">
          {variants.map((variant, idx) => {
            const isOpen = Boolean(openStates[idx]);
            return (
              <div
                key={idx}
                className="rounded-2xl border border-border/80 bg-background/50 p-5 shadow-2xs space-y-4 relative"
              >
                {/* Variant Header */}
                <div className="flex items-center justify-between pb-1 border-b border-border/60">
                  <h3 className="text-sm font-semibold text-foreground">
                    Variant {idx + 1}
                  </h3>
                  <button
                    type="button"
                    onClick={() => removeVariant(idx)}
                    className="size-8 rounded-lg text-muted-foreground hover:text-destructive hover:bg-destructive/10 flex items-center justify-center cursor-pointer transition-colors"
                    aria-label="Delete variant"
                  >
                    <Trash2 className="size-4" />
                  </button>
                </div>

                {/* Name */}
                <div className="space-y-1.5">
                  <Input
                    placeholder="Name (e.g. Size M / Black)"
                    value={variant.name || ""}
                    onChange={(e) => updateVariant(idx, "name", e.target.value)}
                  />
                </div>

                {/* One image; the storefront shows it when this variant is chosen. */}
                {variantImagesOn === false && !variant.image ? (
                  <PlanLockedButton
                    storePublicId={storePublicId}
                    message="Variant images aren't included in your current plan."
                  >
                    Variant image
                  </PlanLockedButton>
                ) : (
                  <ImageDropzone
                    storePublicId={storePublicId}
                    folder="products"
                    caption="Variant image"
                    value={variant.image}
                    onChange={(url) => setVariantImage(idx, url)}
                  />
                )}

                {/* Price & Original Price Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <Label className="text-xs font-semibold text-foreground">
                      Price
                    </Label>
                    <div className="relative">
                      <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm font-semibold text-muted-foreground pointer-events-none">
                        {currencySymbol}
                      </span>
                      <Input
                        type="number"
                        step="0.01"
                        min="0"
                        placeholder="0"
                        value={variant.price || ""}
                        onChange={(e) =>
                          updateVariant(idx, "price", parseFloat(e.target.value) || 0)
                        }
                        className="pl-8"
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <Label className="text-xs font-semibold text-foreground">
                      Original price
                    </Label>
                    <div className="relative">
                      <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm font-semibold text-muted-foreground pointer-events-none">
                        {currencySymbol}
                      </span>
                      <Input
                        type="number"
                        step="0.01"
                        min="0"
                        placeholder="0"
                        value={variant.originalPrice ?? ""}
                        onChange={(e) =>
                          updateVariant(
                            idx,
                            "originalPrice",
                            e.target.value ? parseFloat(e.target.value) : undefined
                          )
                        }
                        className="pl-8"
                      />
                    </div>
                  </div>
                </div>

                {/* Collapsible Show More */}
                <Collapsible open={isOpen} onOpenChange={() => toggleOpen(idx)}>
                  <div className="flex justify-center pt-1">
                    <CollapsibleTrigger asChild>
                      <button
                        type="button"
                        className="inline-flex items-center gap-1 text-xs font-semibold text-foreground/80 hover:text-foreground cursor-pointer py-1 px-3 rounded-lg hover:bg-muted/50 transition-colors"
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

                  <CollapsibleContent className="space-y-4 pt-3 border-t border-border/60 mt-2">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {/* SKU */}
                      <div className="space-y-1.5">
                        <Label className="text-xs font-semibold text-foreground">
                          SKU
                        </Label>
                        <Input
                          placeholder="SKU"
                          value={variant.sku || ""}
                          onChange={(e) => updateVariant(idx, "sku", e.target.value)}
                        />
                      </div>

                      {/* Weight */}
                      <div className="space-y-1.5">
                        <Label className="text-xs font-semibold text-foreground">
                          Weight
                        </Label>
                        <div className="relative">
                          <Input
                            type="number"
                            step="0.01"
                            min="0"
                            placeholder="0"
                            value={variant.weight ?? ""}
                            onChange={(e) =>
                              updateVariant(
                                idx,
                                "weight",
                                e.target.value ? parseFloat(e.target.value) : undefined
                              )
                            }
                            className="pr-8"
                          />
                          <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-medium text-muted-foreground pointer-events-none">
                            g
                          </span>
                        </div>
                      </div>

                    </div>
                  </CollapsibleContent>
                </Collapsible>
              </div>
            );
          })}
        </div>
      ) : (
        <p className="text-xs text-muted-foreground text-center py-4 border border-dashed border-border/80 rounded-xl bg-background/30">
          No variants added yet. Add variants if this product has different sizes,
          colors, or models.
        </p>
      )}

      {/* Action Buttons Row */}
      <div className="flex flex-col sm:flex-row items-center gap-3 pt-1">
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={addVariant}
          className="w-full sm:flex-1 gap-1.5"
        >
          <Plus className="size-4" />
          <span>Add variant</span>
        </Button>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={handleChangeSequence}
          disabled={variants.length <= 1}
          className="w-full sm:flex-1"
        >
          <span>Change variant sequence</span>
        </Button>
      </div>
    </div>
  );
}
