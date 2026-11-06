"use client";

import React, { useState } from "react";
import { AlertTriangle, Trash2 } from "lucide-react";
import { Button } from "@ordexe/ui/components/button";
import { Input } from "@ordexe/ui/components/input";
import { Label } from "@ordexe/ui/components/label";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@ordexe/ui/components/sheet";
import { toast } from "sonner";
import { useDeleteCategory } from "@/hooks/use-categories";
import type { ProductCategory } from "@ordexe/shared/types/product";

interface CategoryDeleteSheetProps {
  storePublicId: string;
  category: ProductCategory | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function CategoryDeleteSheet({
  storePublicId,
  category,
  open,
  onOpenChange,
}: CategoryDeleteSheetProps) {
  const [confirmText, setConfirmText] = useState("");

  const { mutate: deleteCategory, isPending } = useDeleteCategory({
    onSuccess: () => {
      toast.success("Category Deleted", {
        description: `"${category?.name}" has been permanently removed.`,
      });
      onOpenChange(false);
      setConfirmText("");
    },
    onError: (error) => {
      toast.error("Deletion Failed", {
        description: error.message || "Could not delete category.",
      });
    },
  });

  if (!category) return null;

  const handleDelete = () => {
    if (confirmText !== category.name) return;
    deleteCategory({ storePublicId, categoryPublicId: category.publicId });
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side="right"
        className="sm:max-w-md flex flex-col justify-between overflow-y-auto p-4"
      >
        <div className="space-y-6">
          <SheetHeader className="p-0">
            <div className="flex size-12 items-center justify-center rounded-2xl bg-destructive/10 text-destructive mb-2">
              <AlertTriangle className="size-6" />
            </div>
            <SheetTitle className="text-xl font-heading font-bold text-foreground">
              Delete Category
            </SheetTitle>
            <SheetDescription>
              Are you sure you want to delete{" "}
              <span className="font-semibold text-foreground">
                {category.name}
              </span>
              ? This action is permanent and cannot be undone.
            </SheetDescription>
          </SheetHeader>

          <div className="rounded-xl border border-destructive/20 bg-destructive/5 p-4 space-y-2.5">
            <h4 className="text-sm font-semibold text-destructive flex items-center gap-2">
              <AlertTriangle className="size-4 shrink-0" />
              <span>Warning: Catalog Impact</span>
            </h4>
            <p className="text-xs text-muted-foreground leading-relaxed">
              Deleting{" "}
              <strong className="text-foreground">
                {category.name}
              </strong>{" "}
              will remove this category from your storefront navigation. Any products assigned to this category will become uncategorized.
            </p>
          </div>

          <div className="space-y-2 pt-2">
            <Label
              htmlFor="confirm-name"
              className="text-xs font-bold uppercase tracking-wider text-muted-foreground"
            >
              Type{" "}
              <span className="font-mono text-foreground font-semibold">
                {category.name}
              </span>{" "}
              to confirm
            </Label>
            <Input
              id="confirm-name"
              value={confirmText}
              onChange={(e) => setConfirmText(e.target.value)}
              placeholder={category.name}
              disabled={isPending}
              className="h-10 font-mono text-sm focus-visible:ring-destructive"
            />
          </div>
        </div>

        <SheetFooter className="mt-8 flex-row justify-end gap-3 sm:space-x-0 pt-4 border-t border-border">
          <Button
            type="button"
            variant="outline"
            onClick={() => {
              onOpenChange(false);
              setConfirmText("");
            }}
            disabled={isPending}
            className="flex-1 cursor-pointer"
          >
            Cancel
          </Button>
          <Button
            type="button"
            variant="destructive"
            onClick={handleDelete}
            disabled={isPending || confirmText !== category.name}
            className="flex-1 gap-2 cursor-pointer shadow-sm"
          >
            <Trash2 className="size-4" />
            <span>{isPending ? "Deleting..." : "Delete Category"}</span>
          </Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}
