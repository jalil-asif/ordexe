"use client";

import React, { useEffect } from "react";
import { useForm, type Resolver } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { FolderTree, Image as ImageIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { toast } from "sonner";
import { useCreateCategory, useUpdateCategory } from "@/hooks/use-categories";
import type { ProductCategory } from "@/types/product";

const categoryFormSchema = z.object({
  name: z.string().min(1, "Category name is required"),
  description: z.string().optional(),
  image: z.string().url("Must be a valid URL").optional().or(z.literal("")),
  sortOrder: z.coerce.number().int().default(0),
  isActive: z.boolean().default(true),
});

type CategoryFormValues = z.infer<typeof categoryFormSchema>;

interface CategorySheetProps {
  storeId: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  categoryToEdit?: ProductCategory | null;
}

export function CategorySheet({
  storeId,
  open,
  onOpenChange,
  categoryToEdit,
}: CategorySheetProps) {
  const isEditing = Boolean(categoryToEdit);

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
      description: "",
      image: "",
      sortOrder: 0,
      isActive: true,
    },
  });

  const isActiveValue = watch("isActive");

  useEffect(() => {
    if (open) {
      if (categoryToEdit) {
        reset({
          name: categoryToEdit.name || "",
          description: categoryToEdit.description || "",
          image: categoryToEdit.image || "",
          sortOrder: categoryToEdit.sortOrder ?? 0,
          isActive: categoryToEdit.isActive ?? true,
        });
      } else {
        reset({
          name: "",
          description: "",
          image: "",
          sortOrder: 0,
          isActive: true,
        });
      }
    }
  }, [open, categoryToEdit, reset]);

  const { mutate: createCategory, isPending: isCreating } = useCreateCategory({
    onSuccess: (newCat) => {
      toast.success("Category Created", {
        description: `"${newCat.name}" has been added to your catalog.`,
      });
      onOpenChange(false);
    },
    onError: (error) => {
      toast.error("Creation Failed", {
        description: error.message || "Could not create category.",
      });
    },
  });

  const { mutate: updateCategory, isPending: isUpdating } = useUpdateCategory({
    onSuccess: (updatedCat) => {
      toast.success("Category Updated", {
        description: `"${updatedCat.name}" has been saved successfully.`,
      });
      onOpenChange(false);
    },
    onError: (error) => {
      toast.error("Update Failed", {
        description: error.message || "Could not update category.",
      });
    },
  });

  const isPending = isCreating || isUpdating;

  const onSubmitForm = (data: CategoryFormValues) => {
    const payload = {
      name: data.name.trim(),
      description: data.description?.trim() ? data.description.trim() : undefined,
      image: data.image?.trim() ? data.image.trim() : undefined,
      sortOrder: data.sortOrder,
      isActive: data.isActive,
    };

    if (isEditing && categoryToEdit) {
      updateCategory({
        storeId,
        categoryId: categoryToEdit.id,
        payload,
      });
    } else {
      createCategory({
        storeId,
        payload,
      });
    }
  };

  const fieldErrorClass = (field: keyof CategoryFormValues) =>
    errors[field] ? "border-destructive focus-visible:ring-destructive" : "";

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="sm:max-w-md overflow-y-auto p-4">
        <form
          onSubmit={handleSubmit(onSubmitForm)}
          className="flex flex-col h-full justify-between"
        >
          <div className="space-y-6">
            <SheetHeader className="p-0">
              <div className="flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary mb-1">
                <FolderTree className="size-5" />
              </div>
              <SheetTitle className="text-xl font-heading font-bold">
                {isEditing ? "Edit Category" : "Add Category"}
              </SheetTitle>
              <SheetDescription>
                {isEditing
                  ? "Update category details, sorting order, and visibility."
                  : "Create a new product category to organize your storefront inventory."}
              </SheetDescription>
            </SheetHeader>

            <div className="space-y-4 pt-2">
              {/* Category Name */}
              <div className="space-y-1.5">
                <Label htmlFor="cat-name" className="text-sm font-medium">
                  Name <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="cat-name"
                  placeholder="e.g. Bags & Backpacks"
                  {...register("name")}
                  className={`h-10 text-sm ${fieldErrorClass("name")}`}
                  disabled={isPending}
                />
                {errors.name && (
                  <p className="text-xs text-destructive font-medium">
                    {errors.name.message}
                  </p>
                )}
              </div>

              {/* Description */}
              <div className="space-y-1.5">
                <Label htmlFor="cat-desc" className="text-sm font-medium">
                  Description
                </Label>
                <Textarea
                  id="cat-desc"
                  placeholder="Optional description for this category..."
                  rows={3}
                  {...register("description")}
                  className={`text-sm resize-none ${fieldErrorClass("description")}`}
                  disabled={isPending}
                />
                {errors.description && (
                  <p className="text-xs text-destructive font-medium">
                    {errors.description.message}
                  </p>
                )}
              </div>

              {/* Image URL */}
              <div className="space-y-1.5">
                <Label htmlFor="cat-image" className="text-sm font-medium">
                  Image URL
                </Label>
                <div className="relative">
                  <ImageIcon className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground pointer-events-none" />
                  <Input
                    id="cat-image"
                    placeholder="https://media.ordexe.app/..."
                    {...register("image")}
                    className={`h-10 pl-9 font-mono text-xs ${fieldErrorClass("image")}`}
                    disabled={isPending}
                  />
                </div>
                {errors.image && (
                  <p className="text-xs text-destructive font-medium">
                    {errors.image.message}
                  </p>
                )}
              </div>

              {/* Sort Order */}
              <div className="space-y-1.5">
                <Label htmlFor="cat-sort" className="text-sm font-medium">
                  Sort Order
                </Label>
                <Input
                  id="cat-sort"
                  type="number"
                  placeholder="0"
                  {...register("sortOrder")}
                  className={`h-10 text-sm ${fieldErrorClass("sortOrder")}`}
                  disabled={isPending}
                />
                <p className="text-[11px] text-muted-foreground">
                  Lower numbers appear first in storefront navigation.
                </p>
              </div>

              {/* Is Active Switch */}
              <div className="flex items-center justify-between p-3.5 rounded-xl border border-border bg-muted/20">
                <div className="space-y-0.5">
                  <Label className="text-sm font-medium cursor-pointer">
                    Active Status
                  </Label>
                  <p className="text-xs text-muted-foreground">
                    Make this category visible in storefront navigation.
                  </p>
                </div>
                <Switch
                  checked={isActiveValue}
                  onCheckedChange={(val) => setValue("isActive", val, { shouldValidate: true })}
                  disabled={isPending}
                />
              </div>
            </div>
          </div>

          <SheetFooter className="mt-8 flex-row justify-end gap-3 sm:space-x-0 pt-4 border-t border-border">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={isPending}
              className="flex-1 cursor-pointer"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={isPending}
              className="flex-1 cursor-pointer"
            >
              {isPending
                ? "Saving..."
                : isEditing
                ? "Save Changes"
                : "Create Category"}
            </Button>
          </SheetFooter>
        </form>
      </SheetContent>
    </Sheet>
  );
}
