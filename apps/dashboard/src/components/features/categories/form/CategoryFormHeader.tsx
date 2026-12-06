"use client";

import React from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Button } from "@ordexe/ui/components/button";
import { Can } from "@/components/guards/Access";

interface CategoryFormHeaderProps {
  storePublicId: string;
  isEditing?: boolean;
  isSubmitting?: boolean;
}

export function CategoryFormHeader({
  storePublicId,
  isEditing = false,
  isSubmitting = false,
}: CategoryFormHeaderProps) {
  return (
    <div className="flex items-center justify-between gap-4 pb-2">
      {/* Left: Back Arrow & Title */}
      <div className="flex items-center gap-3">
        <Button
          asChild
          variant="ghost"
          size="icon"
          aria-label="Back to categories"
          className="size-9 cursor-pointer -ml-2"
        >
          <Link href={`/admin/stores/${storePublicId}/categories`}>
            <ArrowLeft className="size-5" />
          </Link>
        </Button>
        <h1 className="text-2xl font-heading font-bold tracking-tight text-foreground">
          {isEditing ? "Edit Category" : "Category"}
        </h1>
      </div>

      {/* Right: Cancel & Save Buttons */}
      <div className="flex items-center gap-2.5">
        <Button asChild variant="outline" size="sm" className="cursor-pointer">
          <Link href={`/admin/stores/${storePublicId}/categories`}>Cancel</Link>
        </Button>
        <Can>
          <Button
            type="submit"
            size="sm"
            disabled={isSubmitting}
            className="cursor-pointer shadow-sm px-5 font-medium"
          >
            {isSubmitting ? "Saving..." : "Save"}
          </Button>
        </Can>
      </div>
    </div>
  );
}
