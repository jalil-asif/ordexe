"use client";

import { memo } from "react";
import { toast } from "sonner";
import { Badge } from "@ordexe/ui/components/badge";
import { Input } from "@ordexe/ui/components/input";
import { Label } from "@ordexe/ui/components/label";
import { Switch } from "@ordexe/ui/components/switch";
import { useUpdateCheckoutField } from "@/hooks/use-website-design";
import type { CheckoutField } from "@ordexe/shared/types/storefront";
import { useDesignStorePublicId } from "../store-design-context";

interface CheckoutFieldRowProps {
  field: CheckoutField;
}

export const CheckoutFieldRow = memo(function CheckoutFieldRow({
  field,
}: CheckoutFieldRowProps) {
  const storePublicId = useDesignStorePublicId();

  const updateMutation = useUpdateCheckoutField(storePublicId, {
    onSuccess: () => toast.success("Checkout field configuration saved"),
    onError: (err) =>
      toast.error(err.message || "Failed to save checkout field"),
  });

  const patch = (payload: Partial<CheckoutField>) =>
    updateMutation.mutate({ fieldPublicId: field.publicId, payload });

  return (
    <div className="py-4 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
      <div className="space-y-1.5">
        <div className="flex items-center gap-2">
          <span className="font-medium text-foreground text-sm">
            {field.label || field.fieldType}
          </span>
          {field.isRequired && (
            <Badge
              variant="secondary"
              className="text-[10px] font-mono px-1.5 py-0"
            >
              Required
            </Badge>
          )}
        </div>
        <div className="flex items-center gap-2">
          <Input
            id={`label-${field.id}`}
            defaultValue={field.label}
            onBlur={(e) => {
              const next = e.target.value.trim();
              if (next && next !== field.label) {
                patch({ label: next });
              }
            }}
            className="text-sm max-w-55"
            placeholder="Custom label..."
          />
        </div>
      </div>

      <div className="flex items-center gap-6 self-end sm:self-center">
        <div className="flex items-center space-x-2">
          <Switch
            id={`enabled-${field.id}`}
            checked={field.isEnabled}
            onCheckedChange={(checked) => patch({ isEnabled: checked })}
          />
          <Label
            htmlFor={`enabled-${field.id}`}
            className="text-xs font-semibold cursor-pointer"
          >
            {field.isEnabled ? "Enabled" : "Disabled"}
          </Label>
        </div>

        <div className="flex items-center space-x-2">
          <Switch
            id={`required-${field.id}`}
            checked={field.isRequired}
            disabled={!field.isEnabled}
            onCheckedChange={(checked) => patch({ isRequired: checked })}
          />
          <Label
            htmlFor={`required-${field.id}`}
            className="text-xs font-semibold cursor-pointer"
          >
            Required
          </Label>
        </div>
      </div>
    </div>
  );
});
