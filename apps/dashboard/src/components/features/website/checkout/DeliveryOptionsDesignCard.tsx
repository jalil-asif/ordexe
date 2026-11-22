"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Switch } from "@ordexe/ui/components/switch";
import { Badge } from "@ordexe/ui/components/badge";
import { DesignCard } from "../shared/DesignCard";
import { ReorderButtons } from "../shared/ReorderButtons";
import {
  useDeliveryOptions,
  useUpdateDeliveryOption,
  useReorderDeliveryOptions,
} from "@/hooks/use-delivery-options";
import type { DeliveryOption } from "@ordexe/shared/types/storefront";
import { DELIVERY_OPTION_TYPE } from "@ordexe/shared/types/storefront";
import { MOVE_DIRECTION, type MoveDirection } from "../shared/ReorderButtons";

interface DeliveryOptionsDesignCardProps {
  storePublicId: string;
}

export function DeliveryOptionsDesignCard({
  storePublicId,
}: DeliveryOptionsDesignCardProps) {
  const { data: options, isLoading } = useDeliveryOptions(storePublicId);
  const { mutateAsync: updateOption } = useUpdateDeliveryOption(storePublicId);
  const { mutateAsync: reorderOptions } = useReorderDeliveryOptions(storePublicId);

  const [prevOptions, setPrevOptions] = useState<DeliveryOption[] | undefined>(
    undefined,
  );
  const [localOptions, setLocalOptions] = useState<DeliveryOption[]>([]);

  if (options !== prevOptions) {
    setPrevOptions(options);
    if (options) {
      setLocalOptions([...options].sort((a, b) => a.sortOrder - b.sortOrder));
    } else {
      setLocalOptions([]);
    }
  }

  const toggleActive = async (option: DeliveryOption) => {
    const newIsActive = !option.isActive;

    // Optimistic update
    setLocalOptions((prev) =>
      prev.map((o) =>
        o.id === option.id ? { ...o, isActive: newIsActive } : o,
      ),
    );

    try {
      await updateOption({
        deliveryOptionPublicId: option.publicId,
        payload: { isActive: newIsActive },
      });
      toast.success(
        `${option.name} is now ${newIsActive ? "active" : "inactive"} on storefront`,
      );
    } catch {
      toast.error("Failed to update status");
      // Revert on error
      setLocalOptions(
        [...(options || [])].sort((a, b) => a.sortOrder - b.sortOrder),
      );
    }
  };

  const moveUp = async (index: number) => {
    if (index === 0) return;
    const newOptions = [...localOptions];
    [newOptions[index - 1], newOptions[index]] = [
      newOptions[index],
      newOptions[index - 1],
    ];
    setLocalOptions(newOptions);
    await persistOrder(newOptions);
  };

  const moveDown = async (index: number) => {
    if (index === localOptions.length - 1) return;
    const newOptions = [...localOptions];
    [newOptions[index], newOptions[index + 1]] = [
      newOptions[index + 1],
      newOptions[index],
    ];
    setLocalOptions(newOptions);
    await persistOrder(newOptions);
  };

  const persistOrder = async (orderedOptions: DeliveryOption[]) => {
    try {
      const orderedIds = orderedOptions.map((o) => o.publicId);
      await reorderOptions(orderedIds);
    } catch {
      toast.error("Failed to save order");
      setLocalOptions(
        [...(options || [])].sort((a, b) => a.sortOrder - b.sortOrder),
      );
    }
  };

  return (
    <DesignCard title="Delivery Options">
      {isLoading ? (
        <div className="p-4 text-center text-sm text-muted-foreground">
          Loading delivery options...
        </div>
      ) : localOptions.length === 0 ? (
        <div className="p-4 text-center text-sm text-muted-foreground">
          No delivery options available. Go to Settings {">"} Delivery to create
          one.
        </div>
      ) : (
        <div className="divide-y divide-border">
          {localOptions.map((opt, index) => (
            <div
              key={opt.id}
              className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4 p-4 bg-background"
            >
              <div className="flex items-start sm:items-center gap-3 min-w-0 flex-1">
                <div className="shrink-0 mt-0.5 sm:mt-0">
                  <ReorderButtons
                    canMoveUp={index > 0}
                    canMoveDown={index < localOptions.length - 1}
                    onMove={(dir: MoveDirection) =>
                      dir === MOVE_DIRECTION.UP ? moveUp(index) : moveDown(index)
                    }
                  />
                </div>

                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="font-medium text-sm text-foreground truncate max-w-[200px] sm:max-w-full">
                      {opt.name}
                    </p>
                    <Badge
                      variant={
                        opt.type === DELIVERY_OPTION_TYPE.DELIVERY ? "default" : "secondary"
                      }
                      className="text-[10px] px-1.5 h-4 shrink-0"
                    >
                      {opt.type}
                    </Badge>
                    {Number(opt.price) === 0 ? (
                      <Badge
                        variant="outline"
                        className="text-[10px] px-1.5 h-4 text-emerald-600 border-emerald-600 shrink-0"
                      >
                        Free
                      </Badge>
                    ) : null}
                  </div>
                  {opt.instructions && (
                    <p className="text-xs text-muted-foreground line-clamp-2 sm:line-clamp-1 sm:truncate">
                      {opt.instructions}
                    </p>
                  )}
                </div>
              </div>

              <div className="flex items-center justify-between sm:justify-end gap-2 w-full sm:w-auto shrink-0 border-t sm:border-0 pt-3 sm:pt-0 mt-1 sm:mt-0">
                <span className="text-xs font-medium text-muted-foreground sm:w-12 sm:text-right">
                  {opt.isActive ? "Active" : "Inactive"}
                </span>
                <Switch
                  checked={opt.isActive}
                  onCheckedChange={() => toggleActive(opt)}
                />
              </div>
            </div>
          ))}
        </div>
      )}
    </DesignCard>
  );
}
