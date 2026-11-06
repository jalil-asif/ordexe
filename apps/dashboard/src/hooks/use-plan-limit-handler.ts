"use client";

import { useCallback } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { useAuth } from "@/hooks/use-auth";
import {
  formatFeatureUnavailableMessage,
  formatPlanLimitMessage,
  getPlanLimitDetails,
  getUnavailableFeature,
} from "@/lib/plan-limit";

/**
 * Returns a handler for mutation errors. When the API reports
 * PLAN_LIMIT_REACHED or FEATURE_NOT_AVAILABLE it shows a toast linking to the
 * store's plan and returns true; otherwise it returns false so the caller falls through to its usual error toast.
 *
 * A toast (not a dialog) is used because these errors surface mid-form and a
 * modal would get in the way of unsaved work.
 *
 * @param storePublicId Store whose plan to show. Defaults to the user's first store, which
 *   covers creating an additional store.
 */
export function usePlanLimitHandler(storePublicId?: string) {
  const router = useRouter();
  const { user } = useAuth();
  const targetStorePublicId = storePublicId ?? user?.stores?.[0]?.publicId;

  return useCallback(
    (error: unknown): boolean => {
      const details = getPlanLimitDetails(error);
      const unavailableFeature = details ? null : getUnavailableFeature(error);
      if (!details && !unavailableFeature) return false;

      toast.error(details ? "Plan limit reached" : "Not on your plan", {
        description: details
          ? formatPlanLimitMessage(details)
          : formatFeatureUnavailableMessage(unavailableFeature!),
        duration: 8000,
        action: targetStorePublicId
          ? {
              label: "See plan",
              onClick: () =>
                router.push(`/admin/stores/${targetStorePublicId}/settings/billing`),
            }
          : undefined,
      });
      return true;
    },
    [router, targetStorePublicId],
  );
}
