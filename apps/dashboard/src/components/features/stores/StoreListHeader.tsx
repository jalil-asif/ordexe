"use client";

import Link from "next/link";
import { Plus } from "lucide-react";
import { Button } from "@ordexe/ui/components/button";

export function StoreListHeader() {
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <div className="flex items-center gap-3">
          <h1 className="text-2xl font-bold tracking-tight text-foreground">
            Your stores
          </h1>
        </div>
        <p className="text-sm text-muted-foreground mt-1">
          Manage your storefronts, orders, and payment configurations.
        </p>
      </div>
      <Link href="/onboarding">
        <Button className="gap-2 shrink-0 cursor-pointer shadow-sm">
          <Plus className="size-4" />
          <span>Create store</span>
        </Button>
      </Link>
    </div>
  );
}
