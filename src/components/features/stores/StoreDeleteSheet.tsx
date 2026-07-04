"use client";

import React, { useState } from "react";
import { AlertTriangle, Trash2 } from "lucide-react";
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
import { toast } from "sonner";
import { useDeleteStore } from "@/hooks/use-stores";
import type { Store } from "@/types/store";

interface StoreDeleteSheetProps {
  store: Store;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function StoreDeleteSheet({
  store,
  open,
  onOpenChange,
}: StoreDeleteSheetProps) {
  const [confirmText, setConfirmText] = useState("");

  const { mutate: deleteStore, isPending } = useDeleteStore({
    onSuccess: () => {
      toast.success("Storefront Deleted", {
        description: `"${store.name}" and all associated assets have been permanently removed.`,
      });
      onOpenChange(false);
    },
    onError: (error) => {
      toast.error("Deletion Failed", {
        description: error.message || "Could not delete storefront.",
      });
    },
  });

  const handleDelete = () => {
    if (confirmText !== store.slug) return;
    deleteStore(store.id);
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
              Delete Storefront
            </SheetTitle>
            <SheetDescription>
              Are you sure you want to delete{" "}
              <span className="font-semibold text-foreground">
                {store.name}
              </span>
              ? This action is permanent and cannot be undone.
            </SheetDescription>
          </SheetHeader>

          <div className="rounded-xl border border-destructive/20 bg-destructive/5 p-4 space-y-2.5">
            <h4 className="text-sm font-semibold text-destructive flex items-center gap-2">
              <AlertTriangle className="size-4 shrink-0" />
              <span>Warning: Data Loss</span>
            </h4>
            <p className="text-xs text-muted-foreground leading-relaxed">
              Deleting{" "}
              <strong className="text-foreground">
                ordexe.app/{store.slug}
              </strong>{" "}
              will immediately remove all associated products, spatial
              analytics, 3D storefront configurations, and customer data.
            </p>
          </div>

          <div className="space-y-2 pt-2">
            <Label
              htmlFor="confirm-slug"
              className="text-xs font-bold uppercase tracking-wider text-muted-foreground"
            >
              Type{" "}
              <span className="font-mono text-foreground font-semibold">
                {store.slug}
              </span>{" "}
              to confirm
            </Label>
            <Input
              id="confirm-slug"
              value={confirmText}
              onChange={(e) => setConfirmText(e.target.value)}
              placeholder={store.slug}
              disabled={isPending}
              className="h-10 font-mono text-sm selection:bg-destructive/20 selection:text-destructive focus-visible:ring-destructive"
            />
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
            type="button"
            variant="destructive"
            onClick={handleDelete}
            disabled={isPending || confirmText !== store.slug}
            className="flex-1 gap-2 cursor-pointer shadow-sm"
          >
            <Trash2 className="size-4" />
            <span>{isPending ? "Deleting..." : "Delete Store"}</span>
          </Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}
