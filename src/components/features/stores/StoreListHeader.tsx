"use client";

import React from "react";
import Link from "next/link";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

interface StoreListHeaderProps {
  totalCount: number;
}

export function StoreListHeader({ totalCount }: StoreListHeaderProps) {
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <div className="flex items-center gap-3">
          <h1 className="text-2xl font-bold tracking-tight text-foreground">
            Your Stores
          </h1>
          <Badge
            variant="secondary"
            className="rounded-full px-2.5 py-0.5 text-xs font-semibold"
          >
            {totalCount}
          </Badge>
        </div>
        <p className="text-sm text-muted-foreground mt-1">
          Manage your storefronts, orders, and payment configurations.
        </p>
      </div>
      <Link href="/onboarding/store">
        <Button className="gap-2 shrink-0 cursor-pointer shadow-sm">
          <Plus className="size-4" />
          <span>Create Store</span>
        </Button>
      </Link>
    </div>
  );
}
