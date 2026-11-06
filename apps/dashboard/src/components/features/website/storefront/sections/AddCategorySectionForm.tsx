"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@ordexe/ui/components/button";
import { Label } from "@ordexe/ui/components/label";
import { Switch } from "@ordexe/ui/components/switch";
import { useCreateStorefrontSection } from "@/hooks/use-website-design";
import {
  STOREFRONT_SECTION_LAYOUT,
  STOREFRONT_SECTION_TYPE,
  type StorefrontSectionLayout,
} from "@ordexe/shared/types/storefront";
import { useDesignStorePublicId } from "../../store-design-context";
import { DesignCard } from "../../shared/DesignCard";
import { LayoutStyleToggle } from "../../shared/LayoutStyleToggle";
import { CategorySelectField } from "./CategorySelectField";

interface AddCategorySectionFormProps {
  onClose: () => void;
}

export function AddCategorySectionForm({
  onClose,
}: AddCategorySectionFormProps) {
  const storePublicId = useDesignStorePublicId();
  const [categoryId, setCategoryId] = useState<number | null>(null);
  const [layout, setLayout] = useState<StorefrontSectionLayout>(STOREFRONT_SECTION_LAYOUT.GRID);
  const [featureProducts, setFeatureProducts] = useState(false);

  const createMutation = useCreateStorefrontSection(storePublicId, {
    onSuccess: () => {
      toast.success("Section added to storefront");
      onClose();
    },
    onError: (err) => toast.error(err.message || "Failed to add section"),
  });

  return (
    <DesignCard>
      <div className="flex items-center justify-between border-b border-border pb-2">
        <h3 className="font-medium text-sm text-foreground">
          Product Category
        </h3>
        <Button variant="ghost" size="sm" onClick={onClose}>
          Cancel
        </Button>
      </div>

      <div className="space-y-4">
        <CategorySelectField
          id="category-select"
          value={categoryId}
          onChange={setCategoryId}
        />

        <LayoutStyleToggle value={layout} onChange={setLayout} />

        <div className="flex items-center justify-between pt-2 border-t border-border">
          <div className="flex items-center space-x-2">
            <Switch
              id="feature-only"
              checked={featureProducts}
              onCheckedChange={setFeatureProducts}
            />
            <Label
              htmlFor="feature-only"
              className="text-sm font-medium cursor-pointer"
            >
              Feature up to 4 products only
            </Label>
          </div>
          <Button
            type="button"
            onClick={() =>
              createMutation.mutate({
                type: STOREFRONT_SECTION_TYPE.PRODUCT_CATEGORY,
                categoryId: categoryId ?? undefined,
                layout,
                featureProducts,
                config: { featureProducts },
              })
            }
            disabled={!categoryId || createMutation.isPending}
          >
            Add section
          </Button>
        </div>
      </div>
    </DesignCard>
  );
}
