"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@ordexe/ui/components/button";
import { Input } from "@ordexe/ui/components/input";
import { Label } from "@ordexe/ui/components/label";
import { useCreateStorefrontSection } from "@/hooks/use-website-design";
import { useDesignStorePublicId } from "../../store-design-context";
import { DesignCard } from "../../shared/DesignCard";
import { AppearanceImageDropzone } from "../../appearance/AppearanceImageDropzone";
import { STOREFRONT_SECTION_TYPE } from "@ordexe/shared/types/storefront";

interface AddImageSectionFormProps {
  onClose: () => void;
}

export function AddImageSectionForm({ onClose }: AddImageSectionFormProps) {
  const storePublicId = useDesignStorePublicId();
  const [title, setTitle] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [link, setLink] = useState("");

  const createMutation = useCreateStorefrontSection(storePublicId, {
    onSuccess: () => {
      toast.success("Image section added to storefront");
      onClose();
    },
    onError: (err) => toast.error(err.message || "Failed to add image section"),
  });

  return (
    <DesignCard>
      <div className="flex items-center justify-between border-b border-border pb-2">
        <h3 className="font-medium text-sm text-foreground">Image Section</h3>
        <Button variant="ghost" size="sm" onClick={onClose}>
          Cancel
        </Button>
      </div>

      <div className="space-y-4">
        <div className="space-y-1.5">
          <Label
            htmlFor="img-title"
            className="text-xs font-semibold text-foreground"
          >
            Title (Optional)
          </Label>
          <Input
            id="img-title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Special Promotion or Banner"
          />
        </div>

        <AppearanceImageDropzone
          label="Section Image"
          description="Upload an image or banner to showcase on your storefront"
          value={imageUrl}
          onChange={(url) => setImageUrl(url)}
          aspect="banner"
        />

        <div className="space-y-1.5">
          <Label
            htmlFor="img-link"
            className="text-xs font-semibold text-foreground"
          >
            Link URL (Optional)
          </Label>
          <Input
            id="img-link"
            value={link}
            onChange={(e) => setLink(e.target.value)}
            placeholder="e.g. /category/sale or https://..."
            className="font-mono text-xs"
          />
        </div>

        <div className="flex items-center justify-end pt-2 border-t border-border">
          <Button
            type="button"
            onClick={() =>
              createMutation.mutate({
                type: STOREFRONT_SECTION_TYPE.IMAGE,
                title: title.trim() || null,
                config: {
                  imageUrl: imageUrl.trim(),
                  link: link.trim() || undefined,
                },
              })
            }
            disabled={!imageUrl.trim() || createMutation.isPending}
          >
            Add section
          </Button>
        </div>
      </div>
    </DesignCard>
  );
}
