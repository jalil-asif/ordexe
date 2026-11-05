"use client";

import React from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Button } from "@ordexe/ui/components/button";

interface DiscountFormHeaderProps {
  storePublicId: string;
  isSubmitting?: boolean;
}

export function DiscountFormHeader({
  storePublicId,
  isSubmitting = false,
}: DiscountFormHeaderProps) {
  return (
    <div className="flex items-center justify-between gap-4 pb-2">
      {/* Left: Back Arrow & Title */}
      <div className="flex items-center gap-3">
        <Link href={`/admin/stores/${storePublicId}/discounts`}>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label="Back to discounts"
            className="size-9 cursor-pointer -ml-2"
          >
            <ArrowLeft className="size-5" />
          </Button>
        </Link>
        <h1 className="text-2xl font-heading font-bold tracking-tight text-foreground">
          Discount
        </h1>
      </div>

      {/* Right: Cancel & Save Buttons */}
      <div className="flex items-center gap-2.5">
        <Link href={`/admin/stores/${storePublicId}/discounts`}>
          <Button type="button" variant="outline" size="sm" className="cursor-pointer">
            Cancel
          </Button>
        </Link>
        <Button
          type="submit"
          size="sm"
          disabled={isSubmitting}
          className="cursor-pointer shadow-sm px-5 font-medium"
        >
          {isSubmitting ? "Saving..." : "Save"}
        </Button>
      </div>
    </div>
  );
}
