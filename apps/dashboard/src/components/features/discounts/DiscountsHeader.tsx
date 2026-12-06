"use client";

import React from "react";
import Link from "next/link";
import { Plus } from "lucide-react";
import { Button } from "@ordexe/ui/components/button";
import { Can } from "@/components/guards/Access";
import { Permission } from "@/lib/permissions";

interface DiscountsHeaderProps {
  storePublicId: string;
}

export function DiscountsHeader({ storePublicId }: DiscountsHeaderProps) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
      <div>
        <h1 className="text-2xl sm:text-3xl font-heading font-semibold">
          Discounts
        </h1>
      </div>

      <div className="flex items-center gap-2.5 flex-wrap">
        <Can permission={Permission.DISCOUNTS_CREATE}>
          <Link href={`/admin/stores/${storePublicId}/discounts/new`}>
            <Button
              type="button"
              size="sm"
              className="gap-1.5 w-full sm:w-auto cursor-pointer"
            >
              <Plus className="size-4" />
              <span>Create discount</span>
            </Button>
          </Link>
        </Can>
      </div>
    </div>
  );
}
