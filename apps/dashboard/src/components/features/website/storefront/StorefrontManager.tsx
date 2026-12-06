"use client";

import { useCallback } from "react";
import { toast } from "sonner";
import { Skeleton } from "@ordexe/ui/components/skeleton";
import {
  useStorefrontSections,
  useReorderStorefrontSections,
} from "@/hooks/use-website-design";
import { useCan } from "@/hooks/use-permissions";
import { useDesignStorePublicId } from "../store-design-context";
import { STOREFRONT_SECTION_TYPE } from "@ordexe/shared/types/storefront";
import type { MoveDirection } from "../shared/ReorderButtons";
import { AddSectionControl } from "./AddSectionControl";
import {
  CategorySectionCard,
  LinkSectionCard,
  TextSectionCard,
  ImageSectionCard,
  VideoSectionCard,
  CountdownSectionCard,
  MapSectionCard,
} from "./sections";

export function StorefrontManager() {
  const storePublicId = useDesignStorePublicId();
  const canEdit = useCan();
  const { sections, isLoading } = useStorefrontSections(storePublicId);

  const reorderMutation = useReorderStorefrontSections(storePublicId, {
    onError: (err) => toast.error(err.message || "Failed to reorder sections"),
  });

  const { mutate: reorder } = reorderMutation;

  const handleMove = useCallback(
    (index: number, direction: MoveDirection) => {
      const targetIndex = direction === "UP" ? index - 1 : index + 1;
      if (targetIndex < 0 || targetIndex >= sections.length) return;

      const next = [...sections];
      const [moved] = next.splice(index, 1);
      next.splice(targetIndex, 0, moved);

      reorder(next.map((s) => s.publicId));
    },
    [sections, reorder],
  );

  return (
    <div className="space-y-6">
      {canEdit && <AddSectionControl />}

      {isLoading ? (
        <div className="space-y-3">
          <Skeleton className="h-32 w-full rounded-2xl" />
          <Skeleton className="h-32 w-full rounded-2xl" />
        </div>
      ) : sections.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border p-8 text-center text-muted-foreground space-y-2 bg-card">
          <p className="font-semibold text-foreground">No sections added yet</p>
          <p className="text-xs">
            {canEdit
              ? "Click Add storefront section above to customize and showcase content on your storefront."
              : "The store owner or an admin can add some."}
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {sections.map((section, idx) => {
            const commonProps = {
              section,
              index: idx,
              isFirst: idx === 0,
              isLast: idx === sections.length - 1,
              isReordering: reorderMutation.isPending,
              onMove: handleMove,
            };

            switch (section.type) {
              case STOREFRONT_SECTION_TYPE.LINK:
                return <LinkSectionCard key={section.id} {...commonProps} />;
              case STOREFRONT_SECTION_TYPE.TEXT:
                return <TextSectionCard key={section.id} {...commonProps} />;
              case STOREFRONT_SECTION_TYPE.IMAGE:
                return <ImageSectionCard key={section.id} {...commonProps} />;
              case STOREFRONT_SECTION_TYPE.VIDEO:
                return <VideoSectionCard key={section.id} {...commonProps} />;
              case STOREFRONT_SECTION_TYPE.COUNTDOWN:
                return <CountdownSectionCard key={section.id} {...commonProps} />;
              case STOREFRONT_SECTION_TYPE.MAP:
                return <MapSectionCard key={section.id} {...commonProps} />;
              case STOREFRONT_SECTION_TYPE.PRODUCT_CATEGORY:
              default:
                return <CategorySectionCard key={section.id} {...commonProps} />;
            }
          })}
        </div>
      )}
    </div>
  );
}
