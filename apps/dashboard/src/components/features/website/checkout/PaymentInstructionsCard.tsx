"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@ordexe/ui/components/button";
import { Skeleton } from "@ordexe/ui/components/skeleton";
import { Textarea } from "@ordexe/ui/components/textarea";
import { useStore, useUpdateStore } from "@/hooks/use-stores";
import { useDesignStoreId } from "../store-design-context";
import { DesignCard } from "../shared/DesignCard";

const MAX_LENGTH = 500;

/** The store's "How to pay" note, saved on the store's settings. */
export function PaymentInstructionsCard() {
  const storeId = useDesignStoreId();
  const { store, isLoading } = useStore(storeId);
  const saved = store?.meta?.paymentInstructions ?? "";

  // Follow the saved value until the merchant starts editing.
  const [draft, setDraft] = useState<string | null>(null);
  const value = draft ?? saved;

  const updateMutation = useUpdateStore({
    onSuccess: () => {
      setDraft(null);
      toast.success("Payment instructions saved");
    },
    onError: (err) =>
      toast.error(err.message || "Failed to save payment instructions"),
  });

  const isDirty = value.trim() !== saved.trim();

  return (
    <DesignCard
      title="Payment instructions"
      description="Tell customers how to pay. Shown at checkout, on the order page and in the WhatsApp message."
    >
      {isLoading ? (
        <Skeleton className="h-24 w-full rounded-lg" />
      ) : (
        <div className="space-y-3">
          <Textarea
            id="paymentInstructions"
            aria-label="Payment instructions"
            value={value}
            maxLength={MAX_LENGTH}
            onChange={(event) => setDraft(event.target.value)}
            placeholder="e.g. Cash on delivery, or bKash 017XXXXXXXX (Send Money)"
            className="min-h-24"
          />
          <div className="flex items-center justify-between gap-3">
            <span className="text-xs text-muted-foreground">
              {value.length}/{MAX_LENGTH}
            </span>
            <Button
              type="button"
              size="sm"
              disabled={!isDirty || updateMutation.isPending}
              onClick={() =>
                updateMutation.mutate({
                  storeId,
                  payload: { meta: { paymentInstructions: value.trim() || null } },
                })
              }
            >
              {updateMutation.isPending ? "Saving..." : "Save"}
            </Button>
          </div>
        </div>
      )}
    </DesignCard>
  );
}
