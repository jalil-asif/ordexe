"use client";

import { useEffect, useMemo } from "react";
import { toast } from "sonner";
import { Button } from "@ordexe/ui/components/button";
import { Skeleton } from "@ordexe/ui/components/skeleton";
import { RotateCcwIcon } from "lucide-react";
import {
  useCheckoutFields,
  useSeedCheckoutFields,
} from "@/hooks/use-website-design";
import type { CheckoutField } from "@ordexe/shared/types/storefront";
import { useCan } from "@/hooks/use-permissions";
import { useDesignStorePublicId } from "../store-design-context";
import { DesignCard } from "../shared/DesignCard";
import { CheckoutFieldRow } from "./CheckoutFieldRow";
import { CartItemsToggleCard } from "./CartItemsToggleCard";
import { WhatsAppRoutingNotice } from "./WhatsAppRoutingNotice";
import { DeliveryOptionsDesignCard } from "./DeliveryOptionsDesignCard";

/** Every field but the cart items toggle is one the shopper fills in. */
const isCustomerField = (field: CheckoutField) => field.fieldKey !== "showCartItems";

export function CheckoutManager() {
  const storePublicId = useDesignStorePublicId();
  const canEdit = useCan();
  const { fields, isLoading } = useCheckoutFields(storePublicId);

  const seedMutation = useSeedCheckoutFields(storePublicId, {
    onSuccess: () => toast.success("Default checkout fields initialized"),
    onError: (err) =>
      toast.error(err.message || "Failed to initialize checkout fields"),
  });

  const { mutate: seed, isIdle: seedNotAttempted } = seedMutation;

  // Auto-seed defaults exactly once per mount, and only for someone who may
  // write them; isIdle guards against an endless retry loop when seeding fails.
  useEffect(() => {
    if (canEdit && !isLoading && fields.length === 0 && seedNotAttempted) {
      seed();
    }
  }, [canEdit, isLoading, fields.length, seedNotAttempted, seed]);

  const customerFields = useMemo(() => fields.filter(isCustomerField), [fields]);

  const showCartItemsField = fields.find((f) => f.fieldKey === "showCartItems");

  return (
    <div className="space-y-6">
      <DesignCard
        title="Customer Fields"
        description="Configure contact and identification information requested when placing an order."
        headerAction={
          fields.length && canEdit ? (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => seedMutation.mutate()}
              disabled={seedMutation.isPending}
              className="gap-1.5 shrink-0"
              title="Reset or restore default fields (Name, Phone, Address, Email, Note)"
            >
              <RotateCcwIcon className="size-3.5" />
              <span>Restore defaults</span>
            </Button>
          ) : undefined
        }
      >
        {isLoading ? (
          <div className="space-y-4">
            <Skeleton className="h-12 w-full rounded-xl" />
            <Skeleton className="h-12 w-full rounded-xl" />
            <Skeleton className="h-12 w-full rounded-xl" />
          </div>
        ) : customerFields.length === 0 ? (
          <div className="rounded-xl border border-dashed p-8 text-center text-muted-foreground space-y-4">
            <p className="text-sm">
              No checkout fields configured for this store yet.
            </p>
            {canEdit && (
              <Button
                type="button"
                onClick={() => seedMutation.mutate()}
                disabled={seedMutation.isPending}
              >
                {seedMutation.isPending
                  ? "Initializing..."
                  : "Initialize default fields"}
              </Button>
            )}
          </div>
        ) : (
          <div className="divide-y divide-border">
            {customerFields.map((field) => (
              <CheckoutFieldRow key={field.id} field={field} />
            ))}
          </div>
        )}
      </DesignCard>

      <CartItemsToggleCard field={showCartItemsField} isLoading={isLoading} />

      <DeliveryOptionsDesignCard storePublicId={storePublicId} />

      <WhatsAppRoutingNotice />
    </div>
  );
}
