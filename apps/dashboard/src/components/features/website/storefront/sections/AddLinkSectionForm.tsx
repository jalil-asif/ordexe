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

interface AddLinkSectionFormProps {
  onClose: () => void;
}

export function AddLinkSectionForm({ onClose }: AddLinkSectionFormProps) {
  const storePublicId = useDesignStorePublicId();
  const [title, setTitle] = useState("");
  const [url, setUrl] = useState("");

  const createMutation = useCreateStorefrontSection(storePublicId, {
    onSuccess: () => {
      toast.success("Link section added to storefront");
      onClose();
    },
    onError: (err) => toast.error(err.message || "Failed to add link section"),
  });

  return (
    <DesignCard>
      <div className="flex items-center justify-between border-b border-border pb-2">
        <h3 className="font-medium text-sm text-foreground">Link Section</h3>
        <Button variant="ghost" size="sm" onClick={onClose}>
          Cancel
        </Button>
      </div>

      <div className="space-y-4">
        <div className="space-y-1.5">
          <Label
            htmlFor="link-title"
            className="text-xs font-semibold text-foreground"
          >
            Title
          </Label>
          <Input
            id="link-title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Visit our website or Read our FAQ"
          />
        </div>

        <div className="space-y-1.5">
          <Label
            htmlFor="link-url"
            className="text-xs font-semibold text-foreground"
          >
            URL
          </Label>
          <Input
            id="link-url"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="https://example.com/faq"
            className="font-mono text-xs"
          />
        </div>

        <div className="flex items-center justify-end pt-2 border-t border-border">
          <Button
            type="button"
            onClick={() =>
              createMutation.mutate({
                type: STOREFRONT_SECTION_TYPE.LINK,
                title: title.trim() || "Link",
                config: { url: url.trim() },
              })
            }
            disabled={!url.trim() || createMutation.isPending}
          >
            Add section
          </Button>
        </div>
      </div>
    </DesignCard>
  );
}
