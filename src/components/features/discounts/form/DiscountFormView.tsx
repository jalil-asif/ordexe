"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useForm, type Resolver } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { useCreateDiscount } from "@/hooks/use-discounts";
import { DiscountFormHeader } from "./DiscountFormHeader";
import { DiscountBasicCard } from "./DiscountBasicCard";
import { DiscountValueCard } from "./DiscountValueCard";
import { DiscountRequirementsCard } from "./DiscountRequirementsCard";
import { DiscountStatusCard } from "./DiscountStatusCard";
import { DiscountValidityCard, formatLocalIso } from "./DiscountValidityCard";
import { DiscountLimitsCard } from "./DiscountLimitsCard";
import {
  discountFormSchema,
  type DiscountFormValues,
} from "@/schemas/discount.schema";
import type { CreateDiscountPayload, Discount } from "@/types/discount";

export type { DiscountFormValues };

interface DiscountFormViewProps {
  storeId: string;
  initialData?: Discount | null;
  onSubmit?: (payload: CreateDiscountPayload) => void;
  isSubmitting?: boolean;
}

export function DiscountFormView({
  storeId,
  initialData,
  onSubmit: externalOnSubmit,
  isSubmitting: externalIsSubmitting,
}: DiscountFormViewProps) {
  const router = useRouter();
  const isEditing = Boolean(initialData);

  const { mutate: createDiscount, isPending: isCreating } = useCreateDiscount({
    onSuccess: (newDisc) => {
      toast.success("Discount Created", {
        description: `"${newDisc.title}" has been successfully added.`,
      });
      router.push(`/admin/stores/${storeId}/discounts`);
    },
    onError: (error) => {
      toast.error("Creation Failed", {
        description: error.message || "Could not create discount.",
      });
    },
  });

  const isPending = externalIsSubmitting ?? isCreating;

  const {
    register,
    handleSubmit,
    reset,
    watch,
    setValue,
    formState: { errors },
  } = useForm<DiscountFormValues>({
    resolver: zodResolver(discountFormSchema) as Resolver<DiscountFormValues>,
    defaultValues: {
      type: "DISCOUNT_CODE",
      title: "",
      code: "",
      isActive: true,
      valueType: "PERCENTAGE",
      value: 0,
      minimumRequirement: "NONE",
      minimumPurchaseAmount: 0,
      minimumTotalItems: 0,
      appliesTo: "ORDERS",
      productIds: [],
      categoryIds: [],
      limitTotalUses: false,
      maxTotalUses: 0,
      limitPerCustomer: false,
      maxUsesPerCustomer: 0,
      startDate: formatLocalIso(new Date()),
      hasEndDate: false,
      endDate: "",
    },
  });

  useEffect(() => {
    if (initialData) {
      reset({
        type: initialData.type,
        title: initialData.title || "",
        code: initialData.code || "",
        isActive: initialData.isActive ?? true,
        valueType: initialData.valueType || "PERCENTAGE",
        value: initialData.value ? Number(initialData.value) : 0,
        minimumRequirement: initialData.minimumRequirement || "NONE",
        minimumPurchaseAmount: initialData.minimumPurchaseAmount
          ? Number(initialData.minimumPurchaseAmount)
          : 0,
        minimumTotalItems: initialData.minimumTotalItems ?? 0,
        appliesTo: initialData.appliesTo || "ORDERS",
        productIds: initialData.productIds || [],
        categoryIds: initialData.categoryIds || [],
        limitTotalUses: initialData.limitTotalUses ?? false,
        maxTotalUses: initialData.maxTotalUses ?? 0,
        limitPerCustomer: initialData.limitPerCustomer ?? false,
        maxUsesPerCustomer: initialData.maxUsesPerCustomer ?? 0,
        startDate: initialData.startDate
          ? formatLocalIso(new Date(initialData.startDate))
          : formatLocalIso(new Date()),
        hasEndDate: initialData.hasEndDate ?? false,
        endDate: initialData.endDate
          ? formatLocalIso(new Date(initialData.endDate))
          : "",
      });
    }
  }, [initialData, reset]);

  const onSubmit = (data: DiscountFormValues) => {
    if (data.type === "DISCOUNT_CODE" && !data.code?.trim()) {
      toast.error("Validation Error", {
        description: "Discount code is required for Discount Code policy.",
      });
      return;
    }
    if (data.type === "FREE_DELIVERY" && !data.code?.trim()) {
      toast.error("Validation Error", {
        description: "Discount code is required for Free Delivery policy.",
      });
      return;
    }

    const payload = {
      type: data.type,
      title: data.title.trim(),
      code: data.code?.trim() ? data.code.trim().toUpperCase() : null,
      isActive: data.isActive,
      valueType: data.type !== "FREE_DELIVERY" ? data.valueType : null,
      value: data.type !== "FREE_DELIVERY" ? data.value : null,
      minimumRequirement: data.minimumRequirement,
      minimumPurchaseAmount:
        data.minimumRequirement === "MIN_PURCHASE_AMOUNT"
          ? data.minimumPurchaseAmount
          : null,
      minimumTotalItems:
        data.minimumRequirement === "MIN_TOTAL_ITEMS"
          ? data.minimumTotalItems
          : null,
      appliesTo: data.appliesTo,
      productIds: data.appliesTo === "SPECIFIC_PRODUCTS" ? data.productIds : [],
      categoryIds:
        data.appliesTo === "SPECIFIC_CATEGORIES" ? data.categoryIds : [],
      limitTotalUses: data.limitTotalUses,
      maxTotalUses: data.limitTotalUses ? data.maxTotalUses : null,
      limitPerCustomer: data.limitPerCustomer,
      maxUsesPerCustomer: data.limitPerCustomer
        ? data.maxUsesPerCustomer
        : null,
      startDate: new Date(data.startDate).toISOString(),
      hasEndDate: data.hasEndDate,
      endDate:
        data.hasEndDate && data.endDate
          ? new Date(data.endDate).toISOString()
          : null,
    };

    if (externalOnSubmit) {
      externalOnSubmit(payload);
    } else {
      createDiscount({
        storeId,
        payload,
      });
    }
  };

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="max-w-2xl mx-auto space-y-6 pb-20"
    >
      {/* Top Header Bar */}
      <DiscountFormHeader storeId={storeId} isSubmitting={isPending} />

      {/* Inline Active Switch matching exact UI screenshot */}
      <DiscountStatusCard setValue={setValue} watch={watch} />

      {/* Main Single-Column Stacked Cards */}
      <div className="space-y-6">
        <DiscountBasicCard
          storeId={storeId}
          isEditing={isEditing}
          register={register}
          setValue={setValue}
          watch={watch}
          errors={errors}
        />
        <DiscountValueCard
          storeId={storeId}
          register={register}
          setValue={setValue}
          watch={watch}
          errors={errors}
        />
        <DiscountRequirementsCard
          register={register}
          setValue={setValue}
          watch={watch}
        />
        <DiscountLimitsCard
          register={register}
          setValue={setValue}
          watch={watch}
        />
        <DiscountValidityCard
          register={register}
          setValue={setValue}
          watch={watch}
          errors={errors}
        />
      </div>
    </form>
  );
}
