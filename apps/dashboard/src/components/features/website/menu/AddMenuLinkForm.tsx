"use client";

import { useState } from "react";
import { toast } from "sonner";
import { PlusIcon } from "lucide-react";
import { Button } from "@ordexe/ui/components/button";
import { Input } from "@ordexe/ui/components/input";
import { Label } from "@ordexe/ui/components/label";
import { useCreateStoreMenu } from "@/hooks/use-website-design";
import { useDesignStorePublicId } from "../store-design-context";

interface AddMenuLinkFormProps {
  onClose: () => void;
}

export function AddMenuLinkForm({ onClose }: AddMenuLinkFormProps) {
  const storePublicId = useDesignStorePublicId();
  const [label, setLabel] = useState("");
  const [link, setLink] = useState("");

  const createMutation = useCreateStoreMenu(storePublicId, {
    onSuccess: () => {
      toast.success("Navigation menu added!");
      onClose();
    },
    onError: (err) =>
      toast.error(err.message || "Failed to add navigation link"),
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!label.trim()) return;
    createMutation.mutate({
      label: label.trim(),
      link: link.trim() || "#",
    });
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="pt-4 border-t border-border space-y-4"
    >
      <div className="flex items-center justify-between">
        <span className="text-xs font-semibold text-foreground">
          New Custom Link
        </span>
        <Button type="button" variant="ghost" size="sm" onClick={onClose}>
          Cancel
        </Button>
      </div>
      <div className="flex flex-col gap-3">
        <div className="space-y-1.5">
          <Label
            htmlFor="menu-label"
            className="text-xs font-semibold text-foreground"
          >
            Label Name
          </Label>
          <Input
            id="menu-label"
            value={label}
            onChange={(e) => setLabel(e.target.value)}
          />
        </div>
        <div className="space-y-1.5">
          <Label
            htmlFor="menu-url"
            className="text-xs font-semibold text-foreground"
          >
            Link
          </Label>
          <Input
            id="menu-url"
            value={link}
            onChange={(e) => setLink(e.target.value)}
            className="font-mono text-xs"
          />
        </div>
      </div>
      <div className="flex justify-end pt-1">
        <Button
          type="submit"
          disabled={!label.trim() || createMutation.isPending}
        >
          <PlusIcon className="mr-1.5 size-4" />
          Add link
        </Button>
      </div>
    </form>
  );
}
