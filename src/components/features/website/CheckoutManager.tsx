"use client";

import { useEffect } from "react";
import { toast } from "sonner";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { ShieldAlertIcon, RotateCcwIcon } from "lucide-react";
import {
  useCheckoutFields,
  useUpdateCheckoutField,
  useSeedCheckoutFields,
} from "@/hooks/use-website-design";
import type { CheckoutField } from "@/types/storefront";

interface CheckoutManagerProps {
  storeId: string;
}

export function CheckoutManager({ storeId }: CheckoutManagerProps) {
  const { fields, isLoading } = useCheckoutFields(storeId);

  const updateMutation = useUpdateCheckoutField(storeId, {
    onSuccess: () => {
      toast.success("Checkout field configuration saved");
    },
    onError: (err: Error) => {
      toast.error(err.message || "Failed to save checkout field");
    },
  });

  const seedMutation = useSeedCheckoutFields(storeId, {
    onSuccess: () => {
      toast.success("Default checkout fields initialized");
    },
    onError: (err: Error) => {
      toast.error(err.message || "Failed to initialize checkout fields");
    },
  });

  useEffect(() => {
    if (!isLoading && fields.length === 0 && !seedMutation.isPending) {
      seedMutation.mutate();
    }
  }, [isLoading, fields.length, seedMutation]);

  const handleToggleEnable = (field: CheckoutField) => {
    updateMutation.mutate({
      fieldId: field.id,
      payload: { isEnabled: !field.isEnabled },
    });
  };

  const handleToggleRequired = (field: CheckoutField) => {
    updateMutation.mutate({
      fieldId: field.id,
      payload: { isRequired: !field.isRequired },
    });
  };

  const handleLabelChange = (field: CheckoutField, newLabel: string) => {
    updateMutation.mutate({
      fieldId: field.id,
      payload: { label: newLabel },
    });
  };

  // Categorize fields for clean grouped display
  const customerFields = fields.filter(
    (f) =>
      f.fieldKey !== "address" &&
      (f.section === "CUSTOMER" ||
        [
          "name",
          "phone",
          "email",
          "note",
          "CUSTOMER_NAME",
          "CUSTOMER_PHONE",
          "CUSTOMER_EMAIL",
          "ORDER_NOTE",
        ].includes(f.fieldKey || f.fieldType) ||
        (f.section !== "ITEMS" &&
          f.section !== "DELIVERY" &&
          f.section !== "PAYMENT" &&
          f.fieldKey !== "showCartItems")),
  );

  const showCartItemsField = fields.find(
    (f) => f.fieldKey === "showCartItems" || f.section === "ITEMS",
  );

  return (
    <div className="space-y-6">
      {/* Customer Fields Section */}
      <div className="rounded-2xl border border-border bg-card p-6 shadow-2xs space-y-5">
        <div className="border-b border-border pb-3 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h3 className="text-base font-semibold text-foreground flex items-center gap-2">
              <span>Customer Fields</span>
            </h3>
            <p className="text-xs text-muted-foreground mt-0.5">
              Configure contact and identification information requested when
              placing an order.
            </p>
          </div>
          {fields.length > 0 && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => seedMutation.mutate()}
              disabled={seedMutation.isPending}
              className="gap-1.5 shrink-0"
              title="Reset or restore default fields (Name, Phone, Email, Note)"
            >
              <RotateCcwIcon className="size-3.5" />
              <span>Restore defaults</span>
            </Button>
          )}
        </div>

        <div className="space-y-4">
          {isLoading ? (
            <div className="space-y-4">
              <Skeleton className="h-12 w-full rounded-xl" />
              <Skeleton className="h-12 w-full rounded-xl" />
              <Skeleton className="h-12 w-full rounded-xl" />
            </div>
          ) : fields.length === 0 || customerFields.length === 0 ? (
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
                <div
                  key={field.id}
                  className="py-4 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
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
                          if (
                            e.target.value !== field.label &&
                            e.target.value.trim() !== ""
                          ) {
                            handleLabelChange(field, e.target.value.trim());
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
                        onCheckedChange={() => handleToggleEnable(field)}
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
                        onCheckedChange={() => handleToggleRequired(field)}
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
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Items Section */}
      <div className="rounded-2xl border border-border bg-card p-6 shadow-2xs space-y-5">
        <div className="border-b border-border pb-3">
          <h3 className="text-base font-semibold text-foreground">
            Order Items Review
          </h3>
          <p className="text-xs text-muted-foreground mt-0.5">
            Show selected products and order summary on the checkout review
            screen.
          </p>
        </div>
        <div className="flex items-center justify-between">
          <div>
            <p className="font-medium text-sm text-foreground">
              {showCartItemsField?.label || "Show cart item details"}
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
              checked={showCartItemsField?.isEnabled ?? false}
              disabled={!showCartItemsField || updateMutation.isPending}
              onCheckedChange={() => {
                if (showCartItemsField) {
                  handleToggleEnable(showCartItemsField);
                }
              }}
            />
          )}
        </div>
      </div>

      {/* Notice Section */}
      <div className="rounded-2xl border border-border bg-subtle p-5">
        <div className="flex items-start gap-3 text-sm text-foreground">
          <ShieldAlertIcon className="size-5 shrink-0 text-primary mt-0.5" />
          <div>
            <p className="font-semibold text-xs uppercase tracking-wider text-muted-foreground">
              WhatsApp Order Routing
            </p>
            <p className="text-xs mt-1 leading-relaxed text-muted-foreground">
              When customers complete checkout, their order details are
              formatted and sent directly to your WhatsApp business phone
              number. Keeping Phone / WhatsApp required ensures instant order
              verification.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
