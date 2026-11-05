"use client";

import { toast } from "sonner";
import { Skeleton } from "@ordexe/ui/components/skeleton";
import { Switch } from "@ordexe/ui/components/switch";
import { useUpdateCheckoutField } from "@/hooks/use-website-design";
import type { CheckoutField } from "@ordexe/shared/types/storefront";
import { useDesignStorePublicId } from "../store-design-context";
import { DesignCard } from "../shared/DesignCard";

interface CartItemsToggleCardProps {
  field: CheckoutField | undefined;
  isLoading: boolean;
}

export function CartItemsToggleCard({
  field,
  isLoading,
}: CartItemsToggleCardProps) {
  const storePublicId = useDesignStorePublicId();

  const updateMutation = useUpdateCheckoutField(storePublicId, {
    onSuccess: () => toast.success("Checkout field configuration saved"),
    onError: (err) =>
      toast.error(err.message || "Failed to save checkout field"),
  });

  return (
    <DesignCard
      title="Order Items Review"
      description="Show selected products and order summary on the checkout review screen."
    >
      <div className="flex items-center justify-between">
        <div>
          <p className="font-medium text-sm text-foreground">
            {field?.label || "Show cart item details"}
          </p>
          <p className="text-xs text-muted-foreground">
            Allows customer to review product variants and quantities before
            WhatsApp submission.
          </p>
        </div>
        {isLoading ? (
          <Skeleton className="h-6 w-11 rounded-full" />
        ) : (
          <Switch
            id="enabled-showCartItems"
            checked={field?.isEnabled ?? false}
            disabled={!field || updateMutation.isPending}
            onCheckedChange={(checked) => {
              if (field) {
                updateMutation.mutate({
                  fieldPublicId: field.publicId,
                  payload: { isEnabled: checked },
                });
              }
            }}
          />
        )}
      </div>
    </DesignCard>
  );
}
