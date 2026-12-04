"use client";

import { cn } from "@ordexe/ui/lib/utils";
import { useStoreEntitlements } from "@/hooks/use-billing";
import { usePlanCatalog } from "@/hooks/use-plans";
import { describeDowngrade } from "@/lib/subscription";
import type { PlanPauses } from "@/types/billing";

interface DowngradeChangesProps {
  storePublicId: string;
  /** The stores and members the API says pause; null when none do. */
  pauses: PlanPauses | null;
  /** When the store moves to Basic: "right away", "then". */
  when: string;
  className?: string;
}

/** Everything moving to Basic takes away from this store, one line each. */
export function DowngradeChanges({ storePublicId, pauses, when, className }: DowngradeChangesProps) {
  const now = useStoreEntitlements(storePublicId).data?.features;
  const catalog = usePlanCatalog();
  const basic = catalog?.plans.find((plan) => plan.key === "basic")?.features;
  const { lead, losses } = describeDowngrade(now, basic, pauses, when, catalog?.features ?? []);

  return (
    <div className={cn("space-y-1", className)}>
      <p>{lead}</p>
      {losses.length > 0 && (
        <ul className="list-disc space-y-0.5 pl-5">
          {losses.map((loss) => (
            <li key={loss}>{loss}</li>
          ))}
        </ul>
      )}
    </div>
  );
}
