"use client";

import React from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Check, ChevronsUpDown, Store as StoreIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { toast } from "sonner";
import { useUpdateStore } from "@/hooks/use-stores";
import { BRAND_THEMES } from "@/data/brand-themes";
import { storeFormSchema } from "@/schemas/onboarding.schema";
import { INDUSTRIES } from "@/data/industries";
import type { Store } from "@/types/store";

const editStoreSchema = storeFormSchema.extend({
  category: z.string().min(1, "Category is required"),
});
type EditStoreFormValues = z.infer<typeof editStoreSchema>;

interface StoreEditSheetProps {
  store: Store;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function StoreEditSheet({
  store,
  open,
  onOpenChange,
}: StoreEditSheetProps) {
  const {
    register,
    handleSubmit,
    watch,
    setValue,
    setError,
    formState: { errors },
  } = useForm<EditStoreFormValues>({
    resolver: zodResolver(editStoreSchema),
    defaultValues: {
      name: store.name || "",
      phone: store.phone || "",
      slug: store.slug || "",
      category: store.category || "Retail",
      brandColor: store.brandColor || "primary",
    },
  });

  const category = watch("category");
  const brandColor = watch("brandColor");

  const { mutate: updateStore, isPending } = useUpdateStore({
    onSuccess: (updatedStore) => {
      toast.success("Storefront Updated!", {
        description: `Changes to "${updatedStore.name}" have been saved successfully.`,
      });
      onOpenChange(false);
    },
    onError: (error) => {
      if (error.details?.length) {
        error.details.forEach(({ field, message }) => {
          setError(field as keyof EditStoreFormValues, { message });
        });
      } else {
        toast.error("Update Failed", {
          description: error.message || "Could not update storefront.",
        });
      }
    },
  });

  const onSubmitForm = (data: EditStoreFormValues) => {
    updateStore({
      storeId: store.id,
      payload: {
        name: data.name.trim(),
        phone: data.phone.trim(),
        slug: data.slug.trim(),
        category: data.category,
        brandColor: data.brandColor,
      },
    });
  };

  const fieldErrorClass = (field: keyof EditStoreFormValues) =>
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
                <StoreIcon className="size-5" />
              </div>
              <SheetTitle className="text-xl font-heading font-bold">
                Edit Storefront
              </SheetTitle>
              <SheetDescription>
                Update brand identity, contact details, and link settings for
                your storefront.
              </SheetDescription>
            </SheetHeader>

            <div className="space-y-4 pt-2">
              {/* Store Name */}
              <div className="space-y-1.5">
                <Label htmlFor="edit-name" className="text-sm font-medium">
                  Store Name <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="edit-name"
                  placeholder="e.g. Blue Sky Shop"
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

              {/* Phone Number */}
              <div className="space-y-1.5">
                <Label htmlFor="edit-phone" className="text-sm font-medium">
                  Phone <span className="text-destructive">*</span>
                </Label>
                <div className="flex items-center">
                  <span className="h-10 px-3 bg-muted border border-r-0 border-input rounded-l-lg flex items-center text-xs font-semibold text-foreground select-none shrink-0">
                    +880
                  </span>
                  <Input
                    id="edit-phone"
                    placeholder="1712345678"
                    {...register("phone")}
                    className={`h-10 rounded-l-none font-mono text-sm ${fieldErrorClass("phone")}`}
                    disabled={isPending}
                  />
                </div>
                {errors.phone && (
                  <p className="text-xs text-destructive font-medium">
                    {errors.phone.message}
                  </p>
                )}
              </div>

              {/* Store Slug */}
              <div className="space-y-1.5">
                <Label htmlFor="edit-slug" className="text-sm font-medium">
                  Store Link <span className="text-destructive">*</span>
                </Label>
                <div className="flex items-center">
                  <span className="h-10 px-3 bg-muted border border-r-0 border-input rounded-l-lg flex items-center text-xs text-muted-foreground select-none shrink-0">
                    ordexe.app/
                  </span>
                  <Input
                    id="edit-slug"
                    placeholder="my-store-link"
                    {...register("slug")}
                    className={`h-10 rounded-l-none font-mono text-sm lowercase ${fieldErrorClass("slug")}`}
                    disabled={isPending}
                  />
                </div>
                {errors.slug && (
                  <p className="text-xs text-destructive font-medium">
                    {errors.slug.message}
                  </p>
                )}
              </div>

              {/* Category Dropdown */}
              <div className="space-y-1.5">
                <Label className="text-sm font-medium block">
                  Industry Category
                </Label>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild disabled={isPending}>
                    <Button
                      type="button"
                      variant="outline"
                      className="w-full h-10 justify-between font-normal px-3 bg-background border-input hover:bg-muted/50 cursor-pointer text-sm"
                    >
                      <span className="truncate">
                        {category || "Select Industry"}
                      </span>
                      <ChevronsUpDown className="size-4 opacity-50 shrink-0 ml-2" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent
                    align="start"
                    className="w-(--radix-dropdown-menu-trigger-width) max-h-60"
                  >
                    {INDUSTRIES.map((ind) => (
                      <DropdownMenuItem
                        key={ind}
                        onSelect={() =>
                          setValue("category", ind, { shouldValidate: true })
                        }
                        className="cursor-pointer justify-between"
                      >
                        <span>{ind}</span>
                        {category === ind && (
                          <Check className="size-4 text-primary shrink-0" />
                        )}
                      </DropdownMenuItem>
                    ))}
                  </DropdownMenuContent>
                </DropdownMenu>
                {errors.category && (
                  <p className="text-xs text-destructive font-medium">
                    {errors.category.message}
                  </p>
                )}
              </div>

              {/* Brand Color */}
              <div className="space-y-2 pt-1">
                <Label className="text-sm font-medium block">Brand Color</Label>
                <div className="flex items-center gap-2.5 flex-wrap">
                  {BRAND_THEMES.map((theme) => {
                    const isSelected = brandColor === theme.id;
                    return (
                      <button
                        key={theme.id}
                        type="button"
                        onClick={() =>
                          setValue("brandColor", theme.id, {
                            shouldValidate: true,
                          })
                        }
                        disabled={isPending}
                        aria-label={theme.name}
                        className={`size-8 rounded-full ${theme.bg} flex items-center justify-center cursor-pointer transition-all ${
                          isSelected
                            ? "ring-2 ring-ring ring-offset-2 ring-offset-background scale-105"
                            : "hover:scale-105 opacity-90 hover:opacity-100"
                        }`}
                      >
                        {isSelected && (
                          <Check className="size-3.5 text-background dark:text-foreground drop-shadow-xs font-bold" />
                        )}
                      </button>
                    );
                  })}
                </div>
                {errors.brandColor && (
                  <p className="text-xs text-destructive font-medium">
                    {errors.brandColor.message}
                  </p>
                )}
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
              {isPending ? "Saving..." : "Save Changes"}
            </Button>
          </SheetFooter>
        </form>
      </SheetContent>
    </Sheet>
  );
}
