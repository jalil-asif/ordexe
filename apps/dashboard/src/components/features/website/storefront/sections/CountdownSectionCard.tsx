"use client";

import { memo } from "react";
import { toast } from "sonner";
import { Trash2Icon } from "lucide-react";
import { Button } from "@ordexe/ui/components/button";
import { Input } from "@ordexe/ui/components/input";
import { Label } from "@ordexe/ui/components/label";
import { Textarea } from "@ordexe/ui/components/textarea";
import {
  useUpdateStorefrontSection,
  useDeleteStorefrontSection,
} from "@/hooks/use-website-design";
import type { StorefrontSection, CountdownConfig } from "@ordexe/shared/types/storefront";
import { useDesignStorePublicId } from "../../store-design-context";
import { DesignCard } from "../../shared/DesignCard";
import {
  ReorderButtons,
  type MoveDirection,
} from "../../shared/ReorderButtons";
import { AppearanceImageDropzone } from "../../appearance/AppearanceImageDropzone";

interface CountdownSectionCardProps {
  section: StorefrontSection;
  index: number;
  isFirst: boolean;
  isLast: boolean;
  isReordering: boolean;
  onMove: (index: number, direction: MoveDirection) => void;
}

function formatForDatetimeLocal(isoString?: string) {
  if (!isoString) return "";
  try {
    const d = new Date(isoString);
    if (isNaN(d.getTime())) return "";
    // format as YYYY-MM-DDTHH:mm in local time
    const pad = (n: number) => n.toString().padStart(2, "0");
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
  } catch {
    return "";
  }
}

export const CountdownSectionCard = memo(function CountdownSectionCard({
  section,
  index,
  isFirst,
  isLast,
  isReordering,
  onMove,
}: CountdownSectionCardProps) {
  const storePublicId = useDesignStorePublicId();

  const updateMutation = useUpdateStorefrontSection(storePublicId, {
    onSuccess: () => toast.success("Countdown section updated"),
    onError: (err) => toast.error(err.message || "Failed to update countdown section"),
  });

  const deleteMutation = useDeleteStorefrontSection(storePublicId, {
    onSuccess: () => toast.success("Countdown section deleted"),
    onError: (err) => toast.error(err.message || "Failed to delete countdown section"),
  });

  const currentTitle = section.title || "";
  const config = (section.config || {}) as Partial<CountdownConfig>;
  const currentDescription = config.description || "";
  const currentTargetDate = config.targetDate || "";
  const currentImageUrl = config.imageUrl || "";

  return (
    <DesignCard>
      <div className="flex items-center justify-between border-b border-border pb-2">
        <div className="flex items-center gap-2">
          <h3 className="font-medium text-sm text-foreground">
            Order #{index + 1}
          </h3>
          <span className="text-xs text-muted-foreground">(Countdown Section)</span>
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
            placeholder="e.g. Flash Sale Ends In"
          />
        </div>

        <div className="space-y-1.5">
          <Label className="text-xs font-semibold text-foreground">
            Target Date & Time
          </Label>
          <Input
            type="datetime-local"
            defaultValue={formatForDatetimeLocal(currentTargetDate)}
            onBlur={(e) => {
              const nextVal = e.target.value;
              if (nextVal) {
                const nextIso = new Date(nextVal).toISOString();
                if (nextIso !== currentTargetDate) {
                  updateMutation.mutate({
                    sectionPublicId: section.publicId,
                    config: { ...config, targetDate: nextIso },
                  });
                }
              }
            }}
          />
        </div>

        <div className="space-y-1.5">
          <Label className="text-xs font-semibold text-foreground">
            Description (Optional)
          </Label>
          <Textarea
            defaultValue={currentDescription}
            onBlur={(e) => {
              const next = e.target.value.trim();
              if (next !== currentDescription) {
                updateMutation.mutate({
                  sectionPublicId: section.publicId,
                  config: { ...config, description: next },
                });
              }
            }}
            placeholder="e.g. Get up to 50% off all items before the timer expires!"
            rows={2}
          />
        </div>

        <AppearanceImageDropzone
          label="Background/Banner Image (Optional)"
          description="Upload an image to display behind or alongside your countdown"
          value={currentImageUrl}
          onChange={(url) => {
            updateMutation.mutate({
              sectionPublicId: section.publicId,
              config: { ...config, imageUrl: url },
            });
          }}
          aspect="banner"
        />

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
      </div>
    </DesignCard>
  );
});
