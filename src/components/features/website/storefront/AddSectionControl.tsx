"use client";

import { useState } from "react";
import { PlusIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { AddCategorySectionForm } from "./sections/AddCategorySectionForm";

/**
 * Collapsed "add section" affordance. When more section types exist (image,
 * video, countdown), replace the direct form render with a type picker that
 * mounts the matching Add*SectionForm.
 */
export function AddSectionControl() {
  const [isAdding, setIsAdding] = useState(false);

  if (!isAdding) {
    return (
      <Button
        type="button"
        variant="outline"
        onClick={() => setIsAdding(true)}
        className="w-full border-dashed gap-1.5 cursor-pointer"
      >
        <PlusIcon className="size-4" />
        <span>Add storefront section</span>
      </Button>
    );
  }

  return <AddCategorySectionForm onClose={() => setIsAdding(false)} />;
}
