"use client";

import { memo } from "react";
import { toast } from "sonner";
import { Trash2Icon } from "lucide-react";
import { Button } from "@ordexe/ui/components/button";
import { Label } from "@ordexe/ui/components/label";
import { Switch } from "@ordexe/ui/components/switch";
import {
  useUpdateStorefrontSection,
  useDeleteStorefrontSection,
} from "@/hooks/use-website-design";
import type {
  StorefrontSection,
  ProductCategoryConfig,
} from "@ordexe/shared/types/storefront";
import { useDesignStorePublicId } from "../../store-design-context";
import { DesignCard } from "../../shared/DesignCard";
import { EditOnly } from "../../shared/EditOnly";
import { LayoutStyleToggle } from "../../shared/LayoutStyleToggle";
import {
  ReorderButtons,
  type MoveDirection,
} from "../../shared/ReorderButtons";
import { CategorySelectField } from "./CategorySelectField";

interface CategorySectionCardProps {
  section: StorefrontSection;
  index: number;
  isFirst: boolean;
  isLast: boolean;
  isReordering: boolean;
  onMove: (index: number, direction: MoveDirection) => void;
}

export const CategorySectionCard = memo(function CategorySectionCard({
  section,
  index,
  isFirst,
  isLast,
  isReordering,
  onMove,
}: CategorySectionCardProps) {
  const storePublicId = useDesignStorePublicId();

  const updateMutation = useUpdateStorefrontSection(storePublicId, {
    onSuccess: () => toast.success("Section updated"),
    onError: (err) => toast.error(err.message || "Failed to update section"),
  });

  const deleteMutation = useDeleteStorefrontSection(storePublicId, {
    onSuccess: () => toast.success("Section removed"),
    onError: (err) => toast.error(err.message || "Failed to remove section"),
  });

  return (
    <DesignCard>
      <div className="flex items-center justify-between border-b border-border pb-2">
        <div className="flex items-center gap-2">
          <h3 className="font-medium text-sm text-foreground">
            Order #{index + 1}
          </h3>
          {section.category?.name && (
            <span className="text-xs text-muted-foreground font-normal">
              ({section.category.name})
            </span>
          )}
        </div>
        <ReorderButtons
          canMoveUp={!isFirst}
          canMoveDown={!isLast}
          disabled={isReordering}
          onMove={(direction) => onMove(index, direction)}
        />
      </div>

      <div className="space-y-4">
        <CategorySelectField
          value={section.category?.publicId ?? null}
          onChange={(categoryId) =>
            updateMutation.mutate({ sectionPublicId: section.publicId, categoryId })
          }
          disabled={updateMutation.isPending}
        />

        <LayoutStyleToggle
          value={section.layout}
          onChange={(layout) =>
            updateMutation.mutate({ sectionPublicId: section.publicId, layout })
          }
        />

        <div className="flex items-center justify-between pt-2 border-t border-border">
          <div className="flex items-center space-x-2">
            <Switch
              id={`feature-${section.id}`}
              checked={Boolean(
                (section.config as ProductCategoryConfig)?.featureProducts,
              )}
              onCheckedChange={(checked) =>
                updateMutation.mutate({
                  sectionPublicId: section.publicId,
                  config: {
                    ...(section.config || {}),
                    featureProducts: checked,
                  },
                })
              }
            />
            <Label
              htmlFor={`feature-${section.id}`}
              className="text-sm font-medium cursor-pointer"
            >
              Feature up to 4 products only
            </Label>
          </div>

          <EditOnly>
            <Button
              type="button"
              variant="destructive"
              size="icon"
              onClick={() => deleteMutation.mutate(section.publicId)}
              disabled={deleteMutation.isPending}
              title="Delete section"
            >
              <Trash2Icon className="size-4" />
            </Button>
          </EditOnly>
        </div>
      </div>
    </DesignCard>
  );
});
