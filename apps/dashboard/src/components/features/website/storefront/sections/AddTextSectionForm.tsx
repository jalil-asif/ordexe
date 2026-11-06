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

interface AddTextSectionFormProps {
  onClose: () => void;
}

export function AddTextSectionForm({ onClose }: AddTextSectionFormProps) {
  const storePublicId = useDesignStorePublicId();
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");

  const createMutation = useCreateStorefrontSection(storePublicId, {
    onSuccess: () => {
      toast.success("Text section added to storefront");
      onClose();
    },
    onError: (err) => toast.error(err.message || "Failed to add text section"),
  });

  return (
    <DesignCard>
      <div className="flex items-center justify-between border-b border-border pb-2">
        <h3 className="font-medium text-sm text-foreground">Text Section</h3>
        <Button variant="ghost" size="sm" onClick={onClose}>
          Cancel
        </Button>
      </div>

      <div className="space-y-4">
        <div className="space-y-1.5">
          <Label
            htmlFor="text-title"
            className="text-xs font-semibold text-foreground"
          >
            Title
          </Label>
          <Input
            id="text-title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. About Our Store or Store Policy"
          />
        </div>

        <div className="space-y-1.5">
          <Label
            htmlFor="text-description"
            className="text-xs font-semibold text-foreground"
          >
            Description
          </Label>
          <Textarea
            id="text-description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Enter descriptive text or announcements here..."
            rows={4}
          />
        </div>

        <div className="flex items-center justify-end pt-2 border-t border-border">
          <Button
            type="button"
            onClick={() =>
              createMutation.mutate({
                type: STOREFRONT_SECTION_TYPE.TEXT,
                title: title.trim() || "Text Section",
                config: { description: description.trim() },
              })
            }
            disabled={!description.trim() || createMutation.isPending}
          >
            Add section
          </Button>
        </div>
      </div>
    </DesignCard>
  );
}
