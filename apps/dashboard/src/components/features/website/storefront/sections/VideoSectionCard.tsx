"use client";

import { memo } from "react";
import { toast } from "sonner";
import { Trash2Icon } from "lucide-react";
import { Button } from "@ordexe/ui/components/button";
import { Input } from "@ordexe/ui/components/input";
import { Label } from "@ordexe/ui/components/label";
import {
  useUpdateStorefrontSection,
  useDeleteStorefrontSection,
} from "@/hooks/use-website-design";
import type { StorefrontSection, VideoConfig } from "@ordexe/shared/types/storefront";
import { useDesignStorePublicId } from "../../store-design-context";
import { DesignCard } from "../../shared/DesignCard";
import { EditOnly } from "../../shared/EditOnly";
import {
  ReorderButtons,
  type MoveDirection,
} from "../../shared/ReorderButtons";

interface VideoSectionCardProps {
  section: StorefrontSection;
  index: number;
  isFirst: boolean;
  isLast: boolean;
  isReordering: boolean;
  onMove: (index: number, direction: MoveDirection) => void;
}

export const VideoSectionCard = memo(function VideoSectionCard({
  section,
  index,
  isFirst,
  isLast,
  isReordering,
  onMove,
}: VideoSectionCardProps) {
  const storePublicId = useDesignStorePublicId();

  const updateMutation = useUpdateStorefrontSection(storePublicId, {
    onSuccess: () => toast.success("Video section updated"),
    onError: (err) =>
      toast.error(err.message || "Failed to update video section"),
  });

  const deleteMutation = useDeleteStorefrontSection(storePublicId, {
    onSuccess: () => toast.success("Video section deleted"),
    onError: (err) =>
      toast.error(err.message || "Failed to delete video section"),
  });

  const currentTitle = section.title || "";
  const currentVideoUrl = (section.config as VideoConfig)?.videoUrl || "";

  return (
    <DesignCard>
      <div className="flex items-center justify-between border-b border-border pb-2">
        <div className="flex items-center gap-2">
          <h3 className="font-medium text-sm text-foreground">
            Order #{index + 1}
          </h3>
          <span className="text-xs text-muted-foreground">(Video Section)</span>
        </div>
        <ReorderButtons
          canMoveUp={!isFirst}
          canMoveDown={!isLast}
          disabled={isReordering}
          onMove={(direction) => onMove(index, direction)}
        />
      </div>

      <div className="space-y-4">
        <div className="space-y-1.5">
          <Label className="text-xs font-semibold text-foreground">
            Title (Optional)
          </Label>
          <Input
            defaultValue={currentTitle}
            onBlur={(e) => {
              const next = e.target.value.trim();
              if (next !== currentTitle) {
                updateMutation.mutate({ sectionPublicId: section.publicId, title: next });
              }
            }}
            placeholder="e.g. Product Review"
          />
        </div>

        <div className="space-y-1.5">
          <Label className="text-xs font-semibold text-foreground">
            Video Link
          </Label>
          <Input
            defaultValue={currentVideoUrl}
            onBlur={(e) => {
              const next = e.target.value.trim();
              if (next !== currentVideoUrl) {
                updateMutation.mutate({
                  sectionPublicId: section.publicId,
                  config: { ...(section.config || {}), videoUrl: next },
                });
              }
            }}
            placeholder="e.g. https://www.youtube.com/watch?v=..."
            className="font-mono text-xs"
          />
        </div>

        <EditOnly>
          <div className="flex items-center justify-between pt-2 border-t border-border">
            <span className="text-xs text-muted-foreground">
              Changes save automatically
            </span>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="size-8 text-muted-foreground hover:text-destructive shrink-0 cursor-pointer"
              disabled={deleteMutation.isPending}
              onClick={() => deleteMutation.mutate(section.publicId)}
              title="Delete section"
            >
              <Trash2Icon className="size-4" />
            </Button>
          </div>
        </EditOnly>
      </div>
    </DesignCard>
  );
});
