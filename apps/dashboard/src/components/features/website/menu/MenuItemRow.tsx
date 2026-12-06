"use client";

import { memo } from "react";
import { toast } from "sonner";
import { Trash2Icon } from "lucide-react";
import { Button } from "@ordexe/ui/components/button";
import { Input } from "@ordexe/ui/components/input";
import { Label } from "@ordexe/ui/components/label";
import {
  useUpdateStoreMenu,
  useDeleteStoreMenu,
} from "@/hooks/use-website-design";
import type { StoreMenu } from "@ordexe/shared/types/storefront";
import { useDesignStorePublicId } from "../store-design-context";
import {
  ReorderButtons,
  type MoveDirection,
} from "../shared/ReorderButtons";
import { EditOnly } from "../shared/EditOnly";

interface MenuItemRowProps {
  menu: StoreMenu;
  index: number;
  isFirst: boolean;
  isLast: boolean;
  isReordering: boolean;
  onMove: (index: number, direction: MoveDirection) => void;
}

export const MenuItemRow = memo(function MenuItemRow({
  menu,
  index,
  isFirst,
  isLast,
  isReordering,
  onMove,
}: MenuItemRowProps) {
  const storePublicId = useDesignStorePublicId();

  const updateMutation = useUpdateStoreMenu(storePublicId, {
    onSuccess: () => toast.success("Menu link updated"),
    onError: (err) => toast.error(err.message || "Failed to update menu link"),
  });

  const deleteMutation = useDeleteStoreMenu(storePublicId, {
    onSuccess: () => toast.success("Menu link deleted"),
    onError: (err) => toast.error(err.message || "Failed to delete menu link"),
  });

  const currentLabel = menu.label || menu.name || "";
  const currentLink = menu.link || "";

  return (
    <div className="py-4 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
      <div className="flex flex-col gap-3 flex-1 min-w-0">
        <div className="space-y-1.5">
          <Label className="text-xs font-semibold text-foreground">
            Label Name
          </Label>
          <Input
            defaultValue={currentLabel}
            onBlur={(e) => {
              const next = e.target.value.trim();
              if (next && next !== currentLabel) {
                updateMutation.mutate({ menuPublicId: menu.publicId, label: next });
              }
            }}
          />
        </div>

        <div className="space-y-1.5">
          <Label className="text-xs font-semibold text-foreground">Link</Label>
          <Input
            defaultValue={currentLink}
            onBlur={(e) => {
              const next = e.target.value.trim();
              if (next && next !== currentLink) {
                updateMutation.mutate({ menuPublicId: menu.publicId, link: next });
              }
            }}
            className="font-mono text-xs bg-subtle/40"
          />
        </div>
      </div>

      <div className="flex items-center gap-1 justify-end shrink-0 self-end sm:self-center">
        <ReorderButtons
          canMoveUp={!isFirst}
          canMoveDown={!isLast}
          disabled={isReordering}
          onMove={(direction) => onMove(index, direction)}
        />

        <EditOnly>
          {!menu.isSystem && (
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="size-8 text-muted-foreground hover:text-destructive shrink-0 cursor-pointer ml-1"
              disabled={deleteMutation.isPending}
              onClick={() => deleteMutation.mutate(menu.publicId)}
              title="Delete menu item"
            >
              <Trash2Icon className="size-4" />
            </Button>
          )}
        </EditOnly>
      </div>
    </div>
  );
});
