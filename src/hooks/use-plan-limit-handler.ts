"use client";

import { useCallback } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { useAuth } from "@/hooks/use-auth";
import { formatPlanLimitMessage, getPlanLimitDetails } from "@/lib/plan-limit";

/**
 * Returns a handler for mutation errors. When the API reports
 * PLAN_LIMIT_REACHED it shows an "Upgrade" toast and returns true; otherwise
 * it returns false so the caller falls through to its usual error toast.
 *
 * A toast (not a dialog) is used because these errors surface mid-form and a
 * modal would get in the way of unsaved work.
 *
 * @param storeId Store to upgrade. Defaults to the user's first store, which
 *   covers creating an additional store.
 */
export function usePlanLimitHandler(storeId?: string) {
  const router = useRouter();
  const { user } = useAuth();
  const targetStoreId = storeId ?? user?.stores?.[0]?.id;

  return useCallback(
    (error: unknown): boolean => {
      const details = getPlanLimitDetails(error);
      if (!details) return false;

      toast.error("Plan limit reached", {
        description: formatPlanLimitMessage(details),
        duration: 8000,
        action: targetStoreId
          ? {
              label: "Upgrade",
              onClick: () =>
                router.push(
                  `/admin/stores/${targetStoreId}/settings/billing/upgrade`,
                ),
            }
          : undefined,
      });
      return true;
    },
    [router, targetStoreId],
  );
}
