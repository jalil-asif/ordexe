"use client";

import { useCallback, useState } from "react";
import { toast } from "sonner";
import { Button } from "@ordexe/ui/components/button";
import { Skeleton } from "@ordexe/ui/components/skeleton";
import { NavigationIcon, PlusIcon } from "lucide-react";
import {
  useStoreMenus,
  useReorderStoreMenus,
} from "@/hooks/use-website-design";
import { useCan } from "@/hooks/use-permissions";
import { useDesignStorePublicId } from "../store-design-context";
import { DesignCard } from "../shared/DesignCard";
import type { MoveDirection } from "../shared/ReorderButtons";
import { MenuItemRow } from "./MenuItemRow";
import { AddMenuLinkForm } from "./AddMenuLinkForm";

export function MenuManager() {
  const storePublicId = useDesignStorePublicId();
  const canEdit = useCan();
  const [isAdding, setIsAdding] = useState(false);

  const { menus, isLoading } = useStoreMenus(storePublicId);

  const reorderMutation = useReorderStoreMenus(storePublicId, {
    onError: (err) => toast.error(err.message || "Failed to reorder menus"),
  });

  const { mutate: reorder } = reorderMutation;

  const handleMove = useCallback(
    (index: number, direction: MoveDirection) => {
      const targetIndex = direction === "UP" ? index - 1 : index + 1;
      if (targetIndex < 0 || targetIndex >= menus.length) return;

      const next = [...menus];
      [next[index], next[targetIndex]] = [next[targetIndex], next[index]];

      reorder(next.map((m) => m.publicId));
    },
    [menus, reorder],
  );

  return (
    <div className="space-y-6">
      <DesignCard
        title="Navigation Menu"
        description="Manage storefront header tabs and custom navigation links."
        icon={<NavigationIcon className="size-4 text-primary" />}
      >
        <div className="space-y-4">
          {isLoading ? (
            <div className="space-y-3">
              <Skeleton className="h-16 w-full rounded-xl" />
              <Skeleton className="h-16 w-full rounded-xl" />
            </div>
          ) : menus.length === 0 ? (
            <div className="rounded-xl border border-dashed p-8 text-center text-muted-foreground text-sm">
              {canEdit
                ? "No navigation links added yet. Click Add menu link below to create custom header links (WhatsApp Support, FAQ, #about)."
                : "No navigation links added yet."}
            </div>
          ) : (
            <div className="divide-y divide-border">
              {menus.map((menu, idx) => (
                <MenuItemRow
                  key={menu.id}
                  menu={menu}
                  index={idx}
                  isFirst={idx === 0}
                  isLast={idx === menus.length - 1}
                  isReordering={reorderMutation.isPending}
                  onMove={handleMove}
                />
              ))}
            </div>
          )}

          {canEdit &&
            (!isAdding ? (
              <div className="pt-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setIsAdding(true)}
                  className="w-full border-dashed gap-1.5 cursor-pointer"
                >
                  <PlusIcon className="size-4" />
                  <span>Add menu link</span>
                </Button>
              </div>
            ) : (
              <AddMenuLinkForm onClose={() => setIsAdding(false)} />
            ))}
        </div>
      </DesignCard>
    </div>
  );
}
