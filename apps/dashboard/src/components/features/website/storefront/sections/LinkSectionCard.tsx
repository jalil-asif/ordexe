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
import type { StorefrontSection, LinkConfig } from "@ordexe/shared/types/storefront";
import { useDesignStorePublicId } from "../../store-design-context";
import { DesignCard } from "../../shared/DesignCard";
import { EditOnly } from "../../shared/EditOnly";
import {
  ReorderButtons,
  type MoveDirection,
} from "../../shared/ReorderButtons";

interface LinkSectionCardProps {
  section: StorefrontSection;
  index: number;
  isFirst: boolean;
  isLast: boolean;
  isReordering: boolean;
  onMove: (index: number, direction: MoveDirection) => void;
}

export const LinkSectionCard = memo(function LinkSectionCard({
  section,
  index,
  isFirst,
  isLast,
  isReordering,
  onMove,
}: LinkSectionCardProps) {
  const storePublicId = useDesignStorePublicId();

  const updateMutation = useUpdateStorefrontSection(storePublicId, {
    onSuccess: () => toast.success("Link section updated"),
    onError: (err) => toast.error(err.message || "Failed to update link section"),
  });

  const deleteMutation = useDeleteStorefrontSection(storePublicId, {
    onSuccess: () => toast.success("Link section deleted"),
    onError: (err) => toast.error(err.message || "Failed to delete link section"),
  });

  const currentTitle = section.title || "";
  const currentUrl = (section.config as Partial<LinkConfig> | null)?.url || "";

  return (
    <DesignCard>
      <div className="flex items-center justify-between border-b border-border pb-2">
        <div className="flex items-center gap-2">
          <h3 className="font-medium text-sm text-foreground">
            Order #{index + 1}
          </h3>
          <span className="text-xs text-muted-foreground">(Link Section)</span>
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
          <Label className="text-xs font-semibold text-foreground">Title</Label>
          <Input
            defaultValue={currentTitle}
            onBlur={(e) => {
              const next = e.target.value.trim();
              if (next !== currentTitle) {
                updateMutation.mutate({ sectionPublicId: section.publicId, title: next });
              }
            }}
            placeholder="e.g. Visit our website"
          />
        </div>

        <div className="space-y-1.5">
          <Label className="text-xs font-semibold text-foreground">URL</Label>
          <Input
            defaultValue={currentUrl}
            onBlur={(e) => {
              const next = e.target.value.trim();
              if (next !== currentUrl) {
                updateMutation.mutate({
                  sectionPublicId: section.publicId,
                  config: { ...(section.config || {}), url: next },
                });
              }
            }}
            placeholder="https://example.com"
            className="font-mono text-xs"
          />
        </div>

        <EditOnly>
          <div className="flex items-center justify-between pt-2 border-t border-border">
            <span className="text-xs text-muted-foreground">Changes save automatically</span>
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
