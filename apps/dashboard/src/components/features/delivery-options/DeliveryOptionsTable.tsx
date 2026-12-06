"use client";

import React, { useState } from "react";
import { Trash2Icon, PencilIcon } from "lucide-react";
import { Button } from "@ordexe/ui/components/button";
import { Switch } from "@ordexe/ui/components/switch";
import { Badge } from "@ordexe/ui/components/badge";
import { toast } from "sonner";
import {
  useUpdateDeliveryOption,
  useDeleteDeliveryOption,
} from "@/hooks/use-delivery-options";
import { useCan } from "@/hooks/use-permissions";
import type { DeliveryOption } from "@ordexe/shared/types/storefront";
import { DELIVERY_OPTION_TYPE } from "@ordexe/shared/types/storefront";
import { formatNumber } from "@ordexe/shared/lib/format";
import { Permission } from "@/lib/permissions";

interface DeliveryOptionsTableProps {
  storePublicId: string;
  options: DeliveryOption[];
  isLoading: boolean;
  onEdit: (option: DeliveryOption) => void;
}

export function DeliveryOptionsTable({
  storePublicId,
  options,
  isLoading,
  onEdit,
}: DeliveryOptionsTableProps) {
  const { mutateAsync: updateOption } = useUpdateDeliveryOption(storePublicId);
  const { mutateAsync: deleteOption } = useDeleteDeliveryOption(storePublicId);
  const canUpdate = useCan(Permission.DELIVERY_OPTIONS_UPDATE);
  const canDelete = useCan(Permission.DELIVERY_OPTIONS_DELETE);

  const [deletingId, setDeletingId] = useState<number | null>(null);

  const toggleStatus = async (option: DeliveryOption) => {
    try {
      await updateOption({
        deliveryOptionPublicId: option.publicId,
        payload: { isActive: !option.isActive },
      });
      toast.success(
        `Delivery Option ${option.isActive ? "disabled" : "enabled"}`,
      );
    } catch {
      toast.error("Failed to update status");
    }
  };

  const handleDelete = async (option: DeliveryOption) => {
    if (!confirm(`Are you sure you want to delete "${option.name}"?`)) return;
    try {
      setDeletingId(option.id);
      await deleteOption(option.publicId);
      toast.success("Delivery Option deleted");
    } catch {
      toast.error("Failed to delete option");
    } finally {
      setDeletingId(null);
    }
  };

  if (isLoading) {
    return (
      <div className="p-8 text-center text-muted-foreground text-sm">
        Loading options...
      </div>
    );
  }

  if (options.length === 0) {
    return (
      <div className="p-8 text-center text-muted-foreground text-sm">
        No delivery options created yet.
      </div>
    );
  }

  // Sort by sortOrder for display
  const sortedOptions = [...options].sort((a, b) => a.sortOrder - b.sortOrder);

  return (
    <div className="w-full">
      {/* Mobile View */}
      <div className="flex flex-col sm:hidden w-full">
        {sortedOptions.map((opt) => (
          <div
            key={opt.id}
            className="flex flex-col gap-3 p-4 border-b border-border last:border-0 hover:bg-subtle/30 transition-colors"
          >
            <div className="flex items-start justify-between gap-4">
              <div className="min-w-0 flex-1 space-y-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <p className="font-medium text-sm text-foreground truncate max-w-full">
                    {opt.name}
                  </p>
                  <Badge
                    variant={opt.type === DELIVERY_OPTION_TYPE.DELIVERY ? "default" : "secondary"}
                    className="text-[10px] px-1.5 h-4 shrink-0"
                  >
                    {opt.type}
                  </Badge>
                </div>
                {opt.instructions && (
                  <p className="text-xs text-muted-foreground font-normal line-clamp-2">
                    {opt.instructions}
                  </p>
                )}
              </div>
              <div className="font-mono text-sm font-medium shrink-0 pt-0.5">
                {Number(opt.price) === 0
                  ? "Free"
                  : formatNumber(opt.price)}
              </div>
            </div>

            <div className="flex items-center justify-between mt-1">
              <div className="flex items-center gap-2">
                <Switch
                  checked={opt.isActive}
                  onCheckedChange={() => toggleStatus(opt)}
                  disabled={!canUpdate}
                />
                <span className="text-xs font-medium text-muted-foreground">
                  {opt.isActive ? "Active" : "Inactive"}
                </span>
              </div>
              <div className="flex items-center justify-end gap-1">
                {canUpdate && (
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8 text-muted-foreground hover:text-foreground"
                    onClick={() => onEdit(opt)}
                  >
                    <PencilIcon className="size-4" />
                  </Button>
                )}
                {canDelete && (
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8 text-destructive hover:bg-destructive/10"
                    onClick={() => handleDelete(opt)}
                    disabled={deletingId === opt.id}
                  >
                    <Trash2Icon className="size-4" />
                  </Button>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Desktop View */}
      <div className="hidden sm:block overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="text-xs text-muted-foreground uppercase bg-subtle/50 border-b border-border">
            <tr>
              <th className="px-4 py-3 font-medium">Name</th>
              <th className="px-4 py-3 font-medium">Type</th>
              <th className="px-4 py-3 font-medium">Price</th>
              <th className="px-4 py-3 font-medium">Active</th>
              <th className="px-4 py-3 font-medium text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {sortedOptions.map((opt) => (
              <tr key={opt.id} className="hover:bg-subtle/30 transition-colors">
                <td className="px-4 py-3 font-medium text-foreground">
                  {opt.name}
                  {opt.instructions && (
                    <p className="text-xs text-muted-foreground font-normal truncate max-w-50">
                      {opt.instructions}
                    </p>
                  )}
                </td>
                <td className="px-4 py-3">
                  <Badge
                    variant={opt.type === DELIVERY_OPTION_TYPE.DELIVERY ? "default" : "secondary"}
                  >
                    {opt.type}
                  </Badge>
                </td>
                <td className="px-4 py-3 font-mono">
                  {Number(opt.price) === 0
                    ? "Free"
                    : formatNumber(opt.price)}
                </td>

                <td className="px-4 py-3">
                  <Switch
                    checked={opt.isActive}
                    onCheckedChange={() => toggleStatus(opt)}
                    disabled={!canUpdate}
                  />
                </td>
                <td className="px-4 py-3 text-right">
                  <div className="flex items-center justify-end gap-2">
                    {canUpdate && (
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 text-muted-foreground hover:text-foreground"
                        onClick={() => onEdit(opt)}
                      >
                        <PencilIcon className="size-4" />
                      </Button>
                    )}
                    {canDelete && (
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 text-destructive hover:bg-destructive/10"
                        onClick={() => handleDelete(opt)}
                        disabled={deletingId === opt.id}
                      >
                        <Trash2Icon className="size-4" />
                      </Button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
