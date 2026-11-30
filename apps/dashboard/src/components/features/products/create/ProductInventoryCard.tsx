"use client";

import React, { useState } from "react";
import type { UseFormSetValue, UseFormWatch } from "react-hook-form";
import type { CreateProductFormValues } from "@/schemas/product.schema";
import { Switch } from "@ordexe/ui/components/switch";
import { Label } from "@ordexe/ui/components/label";
import { Input } from "@ordexe/ui/components/input";
import { toast } from "sonner";

/** A stock input's value: blank stays blank (saved as 0 while tracked). */
const stockInput = (value: string) => (value === "" ? null : parseInt(value, 10));

interface ProductInventoryCardProps {
  setValue: UseFormSetValue<CreateProductFormValues>;
  watch: UseFormWatch<CreateProductFormValues>;
}

export function ProductInventoryCard({
  setValue,
  watch,
}: ProductInventoryCardProps) {
  const trackQuantity = watch("trackQuantity");
  const stock = watch("stock");
  const variants = watch("variants") || [];
  const dailyCapacity = watch("dailyCapacity");
  const maxOrderQuantity = watch("maxOrderQuantity");
  const minOrderQuantity = watch("minOrderQuantity");

  const [showDailyCap, setShowDailyCap] = useState(false);
  const [showMaxOrder, setShowMaxOrder] = useState(false);
  const [showMinOrder, setShowMinOrder] = useState(false);
  // The edit form fills in saved values after mount: open those sections then.
  if (dailyCapacity != null && !showDailyCap) setShowDailyCap(true);
  if (maxOrderQuantity != null && !showMaxOrder) setShowMaxOrder(true);
  if (minOrderQuantity != null && !showMinOrder) setShowMinOrder(true);

  return (
    <div className="rounded-2xl border border-border bg-card p-6 shadow-2xs space-y-5">
      <div className="flex items-center justify-between">
        <h2 className="text-base font-semibold text-foreground tracking-tight">
          Inventory
        </h2>
        <button
          type="button"
          onClick={() => toast.info("No inventory history for new product.")}
          className="text-xs font-semibold text-primary hover:underline cursor-pointer"
        >
          View history
        </button>
      </div>

      <div className="space-y-5">
        {/* Track Quantity */}
        <div className="space-y-3">
          <div className="flex items-center space-x-3">
            <Switch
              id="trackQuantity"
              checked={trackQuantity}
              onCheckedChange={(checked) =>
                setValue("trackQuantity", checked, { shouldValidate: true })
              }
            />
            <Label
              htmlFor="trackQuantity"
              className="text-sm font-medium text-foreground cursor-pointer"
            >
              Track quantity
            </Label>
          </div>
          {/* One stock for the product, or one per variant. */}
          {trackQuantity && variants.length === 0 && (
            <div className="pl-9 space-y-1.5 animate-in fade-in-50">
              <Label
                htmlFor="stock"
                className="text-xs font-semibold text-foreground"
              >
                Stock quantity
              </Label>
              <Input
                id="stock"
                type="number"
                min="0"
                placeholder="e.g. 100"
                value={stock ?? ""}
                onChange={(e) =>
                  setValue("stock", stockInput(e.target.value), {
                    shouldValidate: true,
                  })
                }
                className="max-w-35"
              />
            </div>
          )}
          {trackQuantity && variants.length > 0 && (
            <div className="pl-9 space-y-2 animate-in fade-in-50">
              {variants.map((variant, idx) => (
                <div key={idx} className="flex items-center justify-between gap-3">
                  <Label
                    htmlFor={`variant-stock-${idx}`}
                    className="text-xs font-semibold text-foreground truncate"
                  >
                    {variant.name || `Variant ${idx + 1}`}
                  </Label>
                  <Input
                    id={`variant-stock-${idx}`}
                    type="number"
                    min="0"
                    placeholder="0"
                    value={variant.stock ?? ""}
                    onChange={(e) =>
                      setValue(
                        "variants",
                        variants.map((v, i) =>
                          i === idx ? { ...v, stock: stockInput(e.target.value) } : v,
                        ),
                        { shouldValidate: true },
                      )
                    }
                    className="max-w-35"
                  />
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Daily Capacity */}
        <div className="space-y-2">
          <div className="flex items-start space-x-3">
            <Switch
              id="dailyCapacityToggle"
              checked={showDailyCap}
              onCheckedChange={(checked) => {
                setShowDailyCap(checked);
                if (!checked)
                  setValue("dailyCapacity", null, {
                    shouldValidate: true,
                  });
              }}
            />
            <div className="space-y-0.5">
              <Label
                htmlFor="dailyCapacityToggle"
                className="text-sm font-medium text-foreground cursor-pointer block"
              >
                Daily capacity
              </Label>
              <p className="text-xs text-muted-foreground leading-relaxed">
                The maximum number of items you can sell per day
              </p>
            </div>
          </div>
          {showDailyCap && (
            <div className="pl-9 pt-1 animate-in fade-in-50">
              <Input
                type="number"
                min="1"
                placeholder="e.g. 50"
                value={dailyCapacity || ""}
                onChange={(e) =>
                  setValue(
                    "dailyCapacity",
                    e.target.value ? parseInt(e.target.value, 10) : undefined,
                    { shouldValidate: true },
                  )
                }
                className="max-w-35"
              />
            </div>
          )}
        </div>

        {/* Maximum Order Quantity */}
        <div className="space-y-2">
          <div className="flex items-start space-x-3">
            <Switch
              id="maxOrderToggle"
              checked={showMaxOrder}
              onCheckedChange={(checked) => {
                setShowMaxOrder(checked);
                if (!checked)
                  setValue("maxOrderQuantity", null, {
                    shouldValidate: true,
                  });
              }}
            />
            <div className="space-y-0.5">
              <Label
                htmlFor="maxOrderToggle"
                className="text-sm font-medium text-foreground cursor-pointer block"
              >
                Maximum order quantity
              </Label>
              <p className="text-xs text-muted-foreground leading-relaxed">
                The maximum number of items customers can buy per order
              </p>
            </div>
          </div>
          {showMaxOrder && (
            <div className="pl-9 pt-1 animate-in fade-in-50">
              <Input
                type="number"
                min="1"
                placeholder="e.g. 10"
                value={maxOrderQuantity || ""}
                onChange={(e) =>
                  setValue(
                    "maxOrderQuantity",
                    e.target.value ? parseInt(e.target.value, 10) : undefined,
                    { shouldValidate: true },
                  )
                }
                className="max-w-35"
              />
            </div>
          )}
        </div>

        {/* Minimum Order Quantity */}
        <div className="space-y-2">
          <div className="flex items-start space-x-3">
            <Switch
              id="minOrderToggle"
              checked={showMinOrder}
              onCheckedChange={(checked) => {
                setShowMinOrder(checked);
                if (!checked)
                  setValue("minOrderQuantity", null, {
                    shouldValidate: true,
                  });
              }}
            />
            <div className="space-y-0.5">
              <Label
                htmlFor="minOrderToggle"
                className="text-sm font-medium text-foreground cursor-pointer block"
              >
                Minimum order quantity
              </Label>
              <p className="text-xs text-muted-foreground leading-relaxed">
                The minimum number of items customers should buy per order
              </p>
            </div>
          </div>
          {showMinOrder && (
            <div className="pl-9 pt-1 animate-in fade-in-50">
              <Input
                type="number"
                min="1"
                placeholder="e.g. 1"
                value={minOrderQuantity || ""}
                onChange={(e) =>
                  setValue(
                    "minOrderQuantity",
                    e.target.value ? parseInt(e.target.value, 10) : undefined,
                    { shouldValidate: true },
                  )
                }
                className="max-w-35"
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
