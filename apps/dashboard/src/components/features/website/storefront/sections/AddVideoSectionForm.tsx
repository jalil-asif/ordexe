"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@ordexe/ui/components/button";
import { Input } from "@ordexe/ui/components/input";
import { Label } from "@ordexe/ui/components/label";
import { useCreateStorefrontSection } from "@/hooks/use-website-design";
import { useDesignStorePublicId } from "../../store-design-context";
import { DesignCard } from "../../shared/DesignCard";
import { STOREFRONT_SECTION_TYPE } from "@ordexe/shared/types/storefront";

interface AddVideoSectionFormProps {
  onClose: () => void;
}

export function AddVideoSectionForm({ onClose }: AddVideoSectionFormProps) {
  const storePublicId = useDesignStorePublicId();
  const [title, setTitle] = useState("");
  const [videoUrl, setVideoUrl] = useState("");

  const createMutation = useCreateStorefrontSection(storePublicId, {
    onSuccess: () => {
      toast.success("Video section added to storefront");
      onClose();
    },
    onError: (err) => toast.error(err.message || "Failed to add video section"),
  });

  return (
    <DesignCard>
      <div className="flex items-center justify-between border-b border-border pb-2">
        <h3 className="font-medium text-sm text-foreground">Video Section</h3>
        <Button variant="ghost" size="sm" onClick={onClose}>
          Cancel
        </Button>
      </div>

      <div className="space-y-4">
        <div className="space-y-1.5">
          <Label
            htmlFor="vid-title"
            className="text-xs font-semibold text-foreground"
          >
            Title (Optional)
          </Label>
          <Input
            id="vid-title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Product Review or Store Tour"
          />
        </div>

        <div className="space-y-1.5">
          <Label
            htmlFor="vid-url"
            className="text-xs font-semibold text-foreground"
          >
            Video Link
          </Label>
          <Input
            id="vid-url"
            value={videoUrl}
            onChange={(e) => setVideoUrl(e.target.value)}
            placeholder="e.g. https://www.youtube.com/watch?v=..."
            className="font-mono text-xs"
          />
          <p className="text-[11px] text-muted-foreground">
            Supports YouTube, Vimeo, or direct MP4 links.
          </p>
        </div>

        <div className="flex items-center justify-end pt-2 border-t border-border">
          <Button
            type="button"
            onClick={() =>
              createMutation.mutate({
                type: STOREFRONT_SECTION_TYPE.VIDEO,
                title: title.trim() || null,
                config: { videoUrl: videoUrl.trim() },
              })
            }
            disabled={!videoUrl.trim() || createMutation.isPending}
          >
            Add section
          </Button>
        </div>
      </div>
    </DesignCard>
  );
}
