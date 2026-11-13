"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { getDiscountById } from "@/services/discount.service";
import { useUpdateDiscount } from "@/hooks/use-discounts";
import { useRedirectWhenMissing } from "@/hooks/use-redirect-when-missing";
import { toast } from "sonner";
import { DiscountFormView } from "./DiscountFormView";
import { Skeleton } from "@ordexe/ui/components/skeleton";
import { UpdateDiscountPayload } from "@/types/discount";
import { formatApiErrorDetails } from "@ordexe/shared/lib/https";

interface DiscountEditViewProps {
  storePublicId: string;
  discountPublicId: string;
}

export function DiscountEditView({
  storePublicId,
  discountPublicId,
}: DiscountEditViewProps) {
  const router = useRouter();
  const {
    data: discount,
    isLoading,
    isError,
    error,
  } = useQuery({
    queryKey: ["stores", storePublicId, "discounts", discountPublicId],
    queryFn: () => getDiscountById(storePublicId, discountPublicId),
    enabled: Boolean(storePublicId && discountPublicId),
  });
  const notFound = useRedirectWhenMissing(
    error,
    `/admin/stores/${storePublicId}/discounts`,
    "Discount",
  );

  const { mutate: updateDiscount, isPending: isUpdating } = useUpdateDiscount({
    onSuccess: (updatedDisc) => {
      toast.success("Discount Updated", {
        description: `"${updatedDisc.title}" has been updated successfully.`,
      });
      router.push(`/admin/stores/${storePublicId}/discounts`);
    },
    onError: (error) => {
      const detailsMsg =
        formatApiErrorDetails(error) ?? (error.message || "Could not update discount.");
      toast.error("Update Failed", {
        description: detailsMsg,
      });
    },
  });

  const handleUpdate = (rawPayload: UpdateDiscountPayload) => {
    const { type: _type, ...updatePayload } =
      rawPayload as UpdateDiscountPayload & { type?: unknown };
    updateDiscount({
      storePublicId,
      discountPublicId,
      payload: updatePayload as UpdateDiscountPayload,
    });
  };

  if (isLoading) {
    return (
      <div className="max-w-2xl mx-auto space-y-6 pb-20">
        <div className="flex items-center justify-between gap-4 pb-2">
          <div className="flex items-center gap-3">
            <Skeleton className="size-9 rounded-md" />
            <Skeleton className="h-7 w-40 rounded-md" />
          </div>
          <div className="flex items-center gap-2">
            <Skeleton className="h-9 w-20 rounded-md" />
            <Skeleton className="h-9 w-20 rounded-md" />
          </div>
        </div>

        <Skeleton className="h-6 w-24 rounded-full" />

        <div className="space-y-6">
          <Skeleton className="h-64 w-full rounded-2xl" />
          <Skeleton className="h-56 w-full rounded-2xl" />
          <Skeleton className="h-48 w-full rounded-2xl" />
          <Skeleton className="h-44 w-full rounded-2xl" />
          <Skeleton className="h-44 w-full rounded-2xl" />
        </div>
      </div>
    );
  }

  if (notFound) return null;

  if (isError || !discount) {
    return (
      <div className="max-w-2xl mx-auto p-8 text-center rounded-2xl border border-destructive/20 bg-destructive/5 text-destructive space-y-2">
        <h3 className="font-heading font-semibold text-base">
          Failed to load discount
        </h3>
        <p className="text-xs text-muted-foreground">
          The requested discount promotion could not be found or failed to load.
        </p>
      </div>
    );
  }

  return (
    <DiscountFormView
      storePublicId={storePublicId}
      initialData={discount}
      onSubmit={handleUpdate}
      isSubmitting={isUpdating}
    />
  );
}
