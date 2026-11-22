"use client";

import React, { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useForm, type Resolver } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { toast } from "sonner";
import { useCreateCategory, useUpdateCategory } from "@/hooks/use-categories";
import { CategoryFormHeader } from "./CategoryFormHeader";
import { CategoryStatusCard } from "./CategoryStatusCard";
import { CategoryBasicCard } from "./CategoryBasicCard";
import { CategoryProductsCard } from "./CategoryProductsCard";
import type { ProductCategory, Product } from "@ordexe/shared/types/product";
import type { CreateCategoryPayload } from "@/services/category.service";

export const categoryFormSchema = z.object({
  name: z.string().min(1, "Category name is required"),
  slug: z.string().optional().default(""),
  description: z.string().optional().default(""),
  image: z.string().url("Must be a valid URL").optional().or(z.literal("")),
  isActive: z.boolean().default(true),
  productIds: z.array(z.number()).default([]),
});

export type CategoryFormValues = z.infer<typeof categoryFormSchema>;

interface CategoryFormViewProps {
  storePublicId: string;
  initialData?: ProductCategory | null;
  onSubmit?: (payload: CreateCategoryPayload) => void;
  isSubmitting?: boolean;
}

export function CategoryFormView({
  storePublicId,
  initialData,
  onSubmit: externalOnSubmit,
  isSubmitting: externalIsSubmitting,
}: CategoryFormViewProps) {
  const router = useRouter();
  const isEditing = Boolean(initialData);

  const { mutate: createCategory, isPending: isCreating } = useCreateCategory({
    onSuccess: (newCat) => {
      toast.success("Category Created", {
        description: `"${newCat.name}" has been added to your catalog.`,
      });
      router.push(`/admin/stores/${storePublicId}/categories`);
    },
    onError: (error) => {
      toast.error("Creation Failed", {
        description: error.message || "Could not create category.",
      });
    },
  });

  const { mutate: updateCategory, isPending: isUpdating } = useUpdateCategory({
    onSuccess: (updatedCat) => {
      toast.success("Category Saved", {
        description: `"${updatedCat.name}" updates have been saved successfully.`,
      });
      router.push(`/admin/stores/${storePublicId}/categories`);
    },
    onError: (error) => {
      toast.error("Save Failed", {
        description: error.message || "Could not save category updates.",
      });
    },
  });

  const isPending = externalIsSubmitting ?? (isCreating || isUpdating);

  const {
    register,
    handleSubmit,
    reset,
    watch,
    setValue,
    formState: { errors },
  } = useForm<CategoryFormValues>({
    resolver: zodResolver(categoryFormSchema) as Resolver<CategoryFormValues>,
    defaultValues: {
      name: "",
      slug: "",
      description: "",
      image: "",
      isActive: true,
      productIds: [],
    },
  });

  useEffect(() => {
    if (initialData) {
      // If backend returned products relation, extract product ids
      const assignedIds =
        initialData.products?.map((p: Product | number) =>
          typeof p === "number" ? p : p.id
        ) || [];

      reset({
        name: initialData.name || "",
        slug: initialData.slug || "",
        description: initialData.description || "",
        image: initialData.image || "",
        isActive: initialData.isActive ?? true,
        productIds: assignedIds,
      });
    }
  }, [initialData, reset]);

  const onSubmit = (data: CategoryFormValues) => {
    const payload = {
      name: data.name.trim(),
      description: data.description?.trim() || undefined,
      // null removes it.
      image: data.image?.trim() || null,
      isActive: data.isActive,
      productIds: data.productIds || [],
    };

    if (externalOnSubmit) {
      externalOnSubmit(payload);
    } else if (isEditing && initialData) {
      updateCategory({
        storePublicId,
        categoryPublicId: initialData.publicId,
        payload,
      });
    } else {
      createCategory({
        storePublicId,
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
      <CategoryFormHeader
        storePublicId={storePublicId}
        isEditing={isEditing}
        isSubmitting={isPending}
      />

      {/* Inline Active Switch matching exact UI screenshot */}
      <CategoryStatusCard setValue={setValue} watch={watch} />

      {/* Main Single-Column Stacked Cards */}
      <div className="space-y-6">
        <CategoryBasicCard
          storePublicId={storePublicId}
          isEditing={isEditing}
          register={register}
          setValue={setValue}
          watch={watch}
          errors={errors}
        />
        <CategoryProductsCard
          storePublicId={storePublicId}
          selectedIds={watch("productIds") || []}
          onChange={(ids) => setValue("productIds", ids, { shouldDirty: true })}
        />
      </div>
    </form>
  );
}
