"use client";

import { useState } from "react";
import { CircleMinus } from "lucide-react";
import { Skeleton } from "@ordexe/ui/components/skeleton";
import { useStoreEntitlements } from "@/hooks/use-billing";
import { usePlanCatalog } from "@/hooks/use-plans";
import { describeDowngrade } from "@/lib/subscription";
import type { PlanPauses } from "@/types/billing";
import { UPGRADE_COPY } from "./upgrade-copy";

/** How many lines show before "Show N more". */
const SHOWN = 4;

interface DowngradeChangesProps {
  storePublicId: string;
  /** The stores and members the API says pause; null when none do. */
  pauses: PlanPauses | null;
}

/** Everything moving to Basic takes away from this store, one line each. */
export function DowngradeChanges({ storePublicId, pauses }: DowngradeChangesProps) {
  const entitlements = useStoreEntitlements(storePublicId);
  const catalog = usePlanCatalog();
  const [expanded, setExpanded] = useState(false);
  const now = entitlements.data?.features;
  const basic = catalog?.plans.find((plan) => plan.key === "basic")?.features;

  // Only the store's own plan is waited for. The stores and members that pause
  // came with the preview, so a plan list that fails to load must not hide them.
  if (entitlements.isPending) return <Skeleton className="h-24 rounded-2xl" />;

  const losses = describeDowngrade(now, basic, pauses, catalog?.features ?? []);
  if (losses.length === 0) {
    return (
      <p className="text-sm text-muted-foreground">
        {now && basic ? "No features are lost." : "Anything beyond the Basic plan will be paused."}
      </p>
    );
  }

  const shown = expanded ? losses : losses.slice(0, SHOWN);
  return (
    <div className="space-y-2.5">
      <p className="text-sm font-medium text-foreground">What changes</p>
      <ul className="space-y-2">
        {shown.map(({ key, text }) => {
          // The icon the upgrade dialog uses for the same feature; one without gets a minus.
          const Icon = UPGRADE_COPY[key]?.icon ?? CircleMinus;
          return (
            <li key={key} className="flex items-start gap-2.5 text-sm text-foreground">
              <Icon className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
              {text}
            </li>
          );
        })}
      </ul>
      {losses.length > SHOWN && (
        <button
          type="button"
          className="text-sm font-medium text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
          onClick={() => setExpanded(!expanded)}
        >
          {expanded ? "Show less" : `Show ${losses.length - SHOWN} more`}
        </button>
      )}
    </div>
  );
}
