"use client";

import React from "react";
import Link from "next/link";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";

interface DiscountsHeaderProps {
  storeId: string;
}

export function DiscountsHeader({ storeId }: DiscountsHeaderProps) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
      <div>
        <h1 className="text-2xl sm:text-3xl font-heading font-bold tracking-tight text-foreground">
          Discounts
        </h1>
        <p className="text-xs sm:text-sm text-muted-foreground mt-1">
          Manage discount codes, automatic order value promotions, and free delivery offers.
        </p>
      </div>

      <div className="flex items-center gap-2.5 flex-wrap">
        <Link href={`/admin/stores/${storeId}/discounts/new`}>
          <Button
            type="button"
            size="sm"
            className="gap-1.5 w-full sm:w-auto cursor-pointer"
          >
            <Plus className="size-4" />
            <span>Create discount</span>
          </Button>
        </Link>
      </div>
    </div>
  );
}
