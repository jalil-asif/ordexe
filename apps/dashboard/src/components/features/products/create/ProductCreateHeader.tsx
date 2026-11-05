"use client";

import React from "react";
import Link from "next/link";
import { ArrowLeft, ChevronDown, Share2, Check } from "lucide-react";
import { Button } from "@ordexe/ui/components/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@ordexe/ui/components/dropdown-menu";
import { toast } from "sonner";

interface ProductCreateHeaderProps {
  storePublicId: string;
  isSubmitting?: boolean;
}

export function ProductCreateHeader({
  storePublicId,
  isSubmitting,
}: ProductCreateHeaderProps) {
  const handleShare = () => {
    toast.info("Share Link", {
      description: "Product preview link copied to clipboard once created.",
    });
  };

  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
      {/* Left: Back Arrow & Title */}
      <div className="flex items-center gap-3">
        <Link href={`/admin/stores/${storePublicId}/products`}>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label="Back to products"
          >
            <ArrowLeft className="size-4" />
          </Button>
        </Link>
        <h1 className="text-2xl font-heading font-semibold tracking-tight text-foreground">
          Product
        </h1>
      </div>

      {/* Right: Share Dropdown & Save Button */}
      <div className="flex items-center gap-2.5">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              type="button"
              variant="secondary"
              size="sm"
              className="gap-1.5"
            >
              <span>Share</span>
              <ChevronDown className="size-3.5 opacity-60" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-40">
            <DropdownMenuItem
              onSelect={handleShare}
              className="cursor-pointer gap-2"
            >
              <Share2 className="size-3.5" />
              <span>Copy preview link</span>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>

        <Button
          type="submit"
          size="sm"
          disabled={isSubmitting}
          className="gap-1.5"
        >
          {isSubmitting ? (
            <span>Creating...</span>
          ) : (
            <>
              <Check className="size-3.5 stroke-[2.5]" />
              <span>Save</span>
            </>
          )}
        </Button>
      </div>
    </div>
  );
}
