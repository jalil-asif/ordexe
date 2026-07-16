"use client";

import React, { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useForm, type Resolver } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { toast } from "sonner";
import { useCreateCategory, useUpdateCategory } from "@/hooks/use-categories";
import { CategoryFormHeader } from "./CategoryFormHeader";
import { CategoryBasicCard } from "./CategoryBasicCard";
import { CategoryProductsCard } from "./CategoryProductsCard";
import type { ProductCategory } from "@/types/product";

export const categoryFormSchema = z.object({
  name: z.string().min(1, "Category name is required"),
  slug: z.string().optional().default(""),
  description: z.string().optional().default(""),
  image: z.string().url("Must be a valid URL").optional().or(z.literal("")),
  isActive: z.boolean().default(true),
  productIds: z.array(z.string()).default([]),
});

export type CategoryFormValues = z.infer<typeof categoryFormSchema>;

interface CategoryFormViewProps {
  storeId: string;
  initialData?: ProductCategory | null;
}

export function CategoryFormView({
  storeId,
  initialData,
}: CategoryFormViewProps) {
  const router = useRouter();
  const isEditing = Boolean(initialData);

  const { mutate: createCategory, isPending: isCreating } = useCreateCategory({
    onSuccess: (newCat) => {
      toast.success("Category Created", {
        description: `"${newCat.name}" has been added to your catalog.`,
      });
      router.push(`/admin/stores/${storeId}/categories`);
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
      router.push(`/admin/stores/${storeId}/categories`);
    },
    onError: (error) => {
      toast.error("Save Failed", {
        description: error.message || "Could not save category updates.",
      });
    },
  });

  const isSubmitting = isCreating || isUpdating;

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
        initialData.products?.map((p: any) =>
          typeof p === "string" ? p : p.id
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
      image: data.image?.trim() || undefined,
      isActive: data.isActive,
      productIds: data.productIds || [],
    };

    if (isEditing && initialData) {
      updateCategory({
        storeId,
        categoryId: initialData.id,
        payload,
      });
    } else {
      createCategory({
        storeId,
        payload,
      });
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6 max-w-5xl mx-auto">
      {/* Top Header */}
      <CategoryFormHeader
        storeId={storeId}
        isEditing={isEditing}
        isSubmitting={isSubmitting}
      />

      {/* Main Form Content */}
      <div className="space-y-6">
        <CategoryBasicCard
          storeId={storeId}
          register={register}
          errors={errors}
          watch={watch}
          setValue={setValue}
        />

        <CategoryProductsCard
          storeId={storeId}
          selectedIds={watch("productIds") || []}
          onChange={(ids) => setValue("productIds", ids, { shouldDirty: true })}
        />
      </div>
    </form>
  );
}
