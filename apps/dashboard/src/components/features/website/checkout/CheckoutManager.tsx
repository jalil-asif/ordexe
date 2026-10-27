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
import { CHECKOUT_FIELD_SECTION } from "@ordexe/shared/types/storefront";
import { useDesignStoreId } from "../store-design-context";
import { DesignCard } from "../shared/DesignCard";
import { CheckoutFieldRow } from "./CheckoutFieldRow";
import { CartItemsToggleCard } from "./CartItemsToggleCard";
import { PaymentInstructionsCard } from "./PaymentInstructionsCard";
import { WhatsAppRoutingNotice } from "./WhatsAppRoutingNotice";
import { DeliveryOptionsDesignCard } from "./DeliveryOptionsDesignCard";

const CUSTOMER_FIELD_KEYS = [
  "name",
  "phone",
  "email",
  "note",
  "CUSTOMER_NAME",
  "CUSTOMER_PHONE",
  "CUSTOMER_EMAIL",
  "ORDER_NOTE",
];

function isCustomerField(field: CheckoutField): boolean {
  if (field.fieldKey === "showCartItems") {
    return false;
  }
  return (
    field.section === CHECKOUT_FIELD_SECTION.CUSTOMER ||
    CUSTOMER_FIELD_KEYS.includes(field.fieldKey || field.fieldType) ||
    (field.section !== CHECKOUT_FIELD_SECTION.ITEMS &&
      field.section !== CHECKOUT_FIELD_SECTION.DELIVERY &&
      field.section !== CHECKOUT_FIELD_SECTION.PAYMENT)
  );
}

export function CheckoutManager() {
  const storeId = useDesignStoreId();
  const { fields, isLoading } = useCheckoutFields(storeId);

  const seedMutation = useSeedCheckoutFields(storeId, {
    onSuccess: () => toast.success("Default checkout fields initialized"),
    onError: (err) =>
      toast.error(err.message || "Failed to initialize checkout fields"),
  });

  const { mutate: seed, isIdle: seedNotAttempted } = seedMutation;

  // Auto-seed defaults exactly once per mount; isIdle guards against an
  // endless retry loop when seeding fails.
  useEffect(() => {
    if (!isLoading && fields.length === 0 && seedNotAttempted) {
      seed();
    }
  }, [isLoading, fields.length, seedNotAttempted, seed]);

  const customerFields = useMemo(() => fields.filter(isCustomerField), [fields]);

  const showCartItemsField = fields.find(
    (f) => f.fieldKey === "showCartItems" || f.section === CHECKOUT_FIELD_SECTION.ITEMS,
  );

  return (
    <div className="space-y-6">
      <DesignCard
        title="Customer Fields"
        description="Configure contact and identification information requested when placing an order."
        headerAction={
          fields.length ? (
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
            <Button
              type="button"
              onClick={() => seedMutation.mutate()}
              disabled={seedMutation.isPending}
            >
              {seedMutation.isPending
                ? "Initializing..."
                : "Initialize default fields"}
            </Button>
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

      <PaymentInstructionsCard />

      <DeliveryOptionsDesignCard storeId={storeId} />

      <WhatsAppRoutingNotice />
    </div>
  );
}
