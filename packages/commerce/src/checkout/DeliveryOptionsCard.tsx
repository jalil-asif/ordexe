"use client";

import React, { useMemo, useEffect } from "react";
import { TruckIcon } from "lucide-react";
import { Skeleton } from "@ordexe/ui/components/skeleton";
import { RadioGroup, RadioGroupItem } from "@ordexe/ui/components/radio-group";
import { formatMoney } from "@ordexe/shared/lib/format";
import { usePublicDeliveryOptions } from "@ordexe/shared/storefront-api/hooks";
import { DELIVERY_OPTION_TYPE, type DeliveryOption } from "@ordexe/shared/types/storefront";

interface DeliveryOptionsCardProps {
  storeSlug: string;
  brandColor: string;
  currency: string;
  selectedOptionId?: number;
  onSelectOption: (option: DeliveryOption) => void;
}

export function DeliveryOptionsCard({
  storeSlug,
  brandColor,
  currency,
  selectedOptionId,
  onSelectOption,
}: DeliveryOptionsCardProps) {
  const { data: options = [], isLoading } = usePublicDeliveryOptions(storeSlug);

  const visibleOptions = useMemo(() => {
    return options
      .filter((opt) => opt.isActive)
      .sort((a, b) => a.sortOrder - b.sortOrder);
  }, [options]);

  // Auto-select first option if none is selected
  useEffect(() => {
    if (visibleOptions.length && !selectedOptionId) {
      onSelectOption(visibleOptions[0]);
    }
  }, [visibleOptions, selectedOptionId, onSelectOption]);

  if (isLoading) {
    return (
      <div className="p-6 rounded-2xl border border-border bg-card shadow-sm space-y-4">
        <Skeleton className="h-6 w-1/3" />
        <Skeleton className="h-16 w-full rounded-xl" />
        <Skeleton className="h-16 w-full rounded-xl" />
      </div>
    );
  }

  if (visibleOptions.length === 0) {
    return null; // Don't show anything if no delivery options are configured
  }

  return (
    <div className="p-6 rounded-2xl border border-border bg-card shadow-sm space-y-4">
      <div className="flex items-center gap-2 border-b border-border pb-3">
        <TruckIcon className="size-4" style={{ color: brandColor }} />
        <h5 className="font-semibold text-base text-foreground">
          Delivery Method
        </h5>
      </div>

      <RadioGroup
        value={selectedOptionId === undefined ? undefined : String(selectedOptionId)}
        onValueChange={(val) => {
          const opt = visibleOptions.find((o) => String(o.id) === val);
          if (opt) onSelectOption(opt);
        }}
        className="space-y-3 pt-1"
      >
        {visibleOptions.map((opt) => {
          const isSelected = selectedOptionId === opt.id;
          const price = Number(opt.price);

          return (
            <label
              key={opt.id}
              htmlFor={`delivery-${opt.id}`}
              className="relative flex items-start p-4 border rounded-xl cursor-pointer transition-all hover:bg-subtle/30"
              style={{
                borderColor: isSelected ? brandColor : "var(--border)",
                backgroundColor: isSelected ? `${brandColor}08` : undefined,
              }}
            >
              <div className="flex items-center h-5 mr-3 mt-0.5">
                <RadioGroupItem
                  value={String(opt.id)}
                  id={`delivery-${opt.id}`}
                  style={
                    isSelected
                      ? {
                          backgroundColor: brandColor,
                          borderColor: brandColor,
                        }
                      : undefined
                  }
                />
              </div>
              <div className="flex-1 min-w-0 flex justify-between gap-4">
                <div className="space-y-0.5">
                  <div
                    className="font-medium text-sm text-foreground block w-full"
                    style={{ color: isSelected ? brandColor : undefined }}
                  >
                    {opt.name}
                    {opt.type === DELIVERY_OPTION_TYPE.PICKUP && (
                      <span className="ms-2 rounded-full border border-border px-1.5 py-px text-[10px] font-medium uppercase tracking-wide text-muted-foreground align-middle">
                        Pickup
                      </span>
                    )}
                  </div>
                  {opt.instructions && (
                    <p className="text-xs text-muted-foreground leading-snug">
                      {opt.instructions}
                    </p>
                  )}
                </div>
                <div className="text-sm font-semibold shrink-0 text-foreground">
                  {price === 0
                    ? "Free"
                    : formatMoney(price, currency)}
                </div>
              </div>
            </label>
          );
        })}
      </RadioGroup>
    </div>
  );
}
