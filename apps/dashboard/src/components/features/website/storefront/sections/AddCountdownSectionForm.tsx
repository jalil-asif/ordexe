"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@ordexe/ui/components/button";
import { Input } from "@ordexe/ui/components/input";
import { Label } from "@ordexe/ui/components/label";
import { Textarea } from "@ordexe/ui/components/textarea";
import { useCreateStorefrontSection } from "@/hooks/use-website-design";
import { useDesignStorePublicId } from "../../store-design-context";
import { DesignCard } from "../../shared/DesignCard";
import { STOREFRONT_SECTION_TYPE } from "@ordexe/shared/types/storefront";
import { AppearanceImageDropzone } from "../../appearance/AppearanceImageDropzone";
import moment from "moment";

interface AddCountdownSectionFormProps {
  onClose: () => void;
}

export function AddCountdownSectionForm({
  onClose,
}: AddCountdownSectionFormProps) {
  const storePublicId = useDesignStorePublicId();
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [targetDate, setTargetDate] = useState("");
  const [imageUrl, setImageUrl] = useState("");

  const createMutation = useCreateStorefrontSection(storePublicId, {
    onSuccess: () => {
      toast.success("Countdown section added to storefront");
      onClose();
    },
    onError: (err) =>
      toast.error(err.message || "Failed to add countdown section"),
  });

  return (
    <DesignCard>
      <div className="flex items-center justify-between border-b border-border pb-2">
        <h3 className="font-medium text-sm text-foreground">
          Countdown Section
        </h3>
        <Button variant="ghost" size="sm" onClick={onClose}>
          Cancel
        </Button>
      </div>

      <div className="space-y-4">
        <div className="space-y-1.5">
          <Label
            htmlFor="cd-title"
            className="text-xs font-semibold text-foreground"
          >
            Title
          </Label>
          <Input
            id="cd-title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Flash Sale Ends In or Grand Opening"
          />
        </div>

        <div className="space-y-1.5">
          <Label
            htmlFor="cd-date"
            className="text-xs font-semibold text-foreground"
          >
            Target Date & Time
          </Label>
          <Input
            id="cd-date"
            type="datetime-local"
            value={targetDate}
            onChange={(e) => setTargetDate(e.target.value)}
          />
        </div>

        <div className="space-y-1.5">
          <Label
            htmlFor="cd-desc"
            className="text-xs font-semibold text-foreground"
          >
            Description (Optional)
          </Label>
          <Textarea
            id="cd-desc"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="e.g. Get up to 50% off all items before the timer expires!"
            rows={2}
          />
        </div>

        <AppearanceImageDropzone
          label="Background/Banner Image (Optional)"
          description="Upload an image to display behind or alongside your countdown"
          value={imageUrl}
          onChange={(url) => setImageUrl(url)}
          aspect="banner"
        />

        <div className="flex items-center justify-end pt-2 border-t border-border">
          <Button
            type="button"
            onClick={() => {
              const isoDate = targetDate
                ? moment(targetDate).toISOString()
                : moment().add(3, "days").toISOString();
              createMutation.mutate({
                type: STOREFRONT_SECTION_TYPE.COUNTDOWN,
                title: title.trim() || "Flash Sale",
                config: {
                  targetDate: isoDate,
                  description: description.trim() || undefined,
                  imageUrl: imageUrl.trim() || undefined,
                },
              });
            }}
            disabled={createMutation.isPending}
          >
            Add section
          </Button>
        </div>
      </div>
    </DesignCard>
  );
}
