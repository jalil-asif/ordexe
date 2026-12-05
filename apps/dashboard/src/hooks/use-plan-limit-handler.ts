"use client";

import { useCallback } from "react";
import { useUpgradeDialogStore, type UpgradeReason } from "@/store/use-upgrade-dialog-store";
import { ApiError } from "@ordexe/shared/lib/https";
import { FEATURE_NOT_AVAILABLE, ORDER_LOCKED, PLAN_LIMIT_REACHED } from "@ordexe/shared/lib/api-errors";

/**
 * Opens the upgrade dialog for a `reason`: a plan `feature` (the dialog says
 * what it does and which plan has more of it), or a `title` and `message`.
 *
 * @param storePublicId Store whose plan the dialog's Choose buttons change and
 * charge. Without one the dialog only tells: it offers no purchase.
 */
export function useUpgradePrompt(storePublicId?: string) {
  const open = useUpgradeDialogStore((state) => state.open);

  return useCallback(
    (reason: UpgradeReason) => open({ ...reason, storePublicId }),
    [open, storePublicId],
  );
}

/**
 * Returns a handler for mutation errors. When the API reports
 * PLAN_LIMIT_REACHED, FEATURE_NOT_AVAILABLE or ORDER_LOCKED it opens the upgrade dialog
 * with the API's message and returns true; otherwise it returns false so the
 * caller falls through to its usual error toast.
 */
export function usePlanLimitHandler(storePublicId?: string) {
  const showUpgrade = useUpgradePrompt(storePublicId);

  return useCallback(
    (error: unknown): boolean => {
      if (!(error instanceof ApiError)) return false;
      if (error.code === PLAN_LIMIT_REACHED) {
        showUpgrade({ title: "Plan limit reached", message: error.message });
        return true;
      }
      if (error.code === FEATURE_NOT_AVAILABLE) {
        showUpgrade({ title: "Not on your plan", message: error.message });
        return true;
      }
      if (error.code === ORDER_LOCKED) {
        showUpgrade({ title: "This order is locked", message: error.message });
        return true;
      }
      return false;
    },
    [showUpgrade],
  );
}
