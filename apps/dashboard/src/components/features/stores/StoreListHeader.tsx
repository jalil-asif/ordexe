"use client";

import { Lock, Plus } from "lucide-react";
import { Button } from "@ordexe/ui/components/button";
import { UpgradeBanner } from "@/components/features/billing/UpgradeBanner";
import { useStoreCreation } from "@/hooks/use-stores";

export function StoreListHeader() {
  const { locked, start, storePublicId } = useStoreCreation();
  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-bold tracking-tight text-foreground">
              Your stores
            </h1>
          </div>
          <p className="text-sm text-muted-foreground mt-1">
            Manage your storefronts and orders.
          </p>
        </div>
        <Button
          className="gap-2 shrink-0 cursor-pointer shadow-sm"
          onClick={start}
        >
          {locked ? <Lock className="size-4" /> : <Plus className="size-4" />}
          <span>Create store</span>
        </Button>
      </div>

      {locked && storePublicId && <UpgradeBanner storePublicId={storePublicId} feature="multiple-stores" />}
    </div>
  );
}
