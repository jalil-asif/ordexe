"use client";

import React from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ChevronDown,
  Share2,
  Check,
  Trash2,
  Loader2,
} from "lucide-react";
import { Button } from "@ordexe/ui/components/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@ordexe/ui/components/dropdown-menu";
import { toast } from "sonner";
import { Can } from "@/components/guards/Access";

interface ProductEditHeaderProps {
  storePublicId: string;
  isSubmitting?: boolean;
  isDeleting?: boolean;
  /** Omit to hide the delete action (e.g. roles that cannot delete). */
  onDelete?: () => void;
}

export function ProductEditHeader({
  storePublicId,
  isSubmitting,
  isDeleting,
  onDelete,
}: ProductEditHeaderProps) {
  const handleShare = () => {
    toast.info("Share Link", {
      description: "Product preview link copied to clipboard.",
    });
  };

  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-border/60">
      {/* Left: Back Arrow & Title */}
      <div className="flex items-center gap-3">
        <Button
          asChild
          variant="outline"
          size="icon"
          aria-label="Back to products"
        >
          <Link href={`/admin/stores/${storePublicId}/products`}>
            <ArrowLeft className="size-4" />
          </Link>
        </Button>
        <h1 className="text-2xl sm:text-3xl font-heading font-bold tracking-tight text-foreground">
          Edit Product
        </h1>
      </div>

      {/* Right: Actions & Save Button */}
      <div className="flex items-center gap-2.5">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              type="button"
              variant="secondary"
              size="sm"
              className="gap-1.5"
            >
              <span>More</span>
              <ChevronDown className="size-3.5 opacity-60" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-44">
            <DropdownMenuItem
              onSelect={handleShare}
              className="cursor-pointer gap-2"
            >
              <Share2 className="size-3.5" />
              <span>Copy preview link</span>
            </DropdownMenuItem>
            {onDelete && (
              <>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  onSelect={onDelete}
                  disabled={isDeleting}
                  className="cursor-pointer gap-2 text-destructive focus:text-destructive focus:bg-destructive/10"
                >
                  {isDeleting ? (
                    <Loader2 className="size-3.5 animate-spin" />
                  ) : (
                    <Trash2 className="size-3.5" />
                  )}
                  <span>{isDeleting ? "Deleting..." : "Delete product"}</span>
                </DropdownMenuItem>
              </>
            )}
          </DropdownMenuContent>
        </DropdownMenu>

        <Can>
          <Button
            type="submit"
            size="sm"
            disabled={isSubmitting}
            className="gap-1.5"
          >
            {isSubmitting ? (
              <span>Saving...</span>
            ) : (
              <>
                <Check className="size-3.5 stroke-[2.5]" />
                <span>Save</span>
              </>
            )}
          </Button>
        </Can>
      </div>
    </div>
  );
}
