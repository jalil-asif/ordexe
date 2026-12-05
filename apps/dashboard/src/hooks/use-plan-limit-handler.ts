"use client";

import { useCallback } from "react";
import { useAuth } from "@/hooks/use-auth";
import { useUpgradeDialogStore } from "@/store/use-upgrade-dialog-store";
import { ApiError } from "@ordexe/shared/lib/https";
import { FEATURE_NOT_AVAILABLE, ORDER_LOCKED, PLAN_LIMIT_REACHED } from "@ordexe/shared/lib/api-errors";

/**
 * Opens the upgrade dialog with `title` and `message`.
 *
 * @param storePublicId Store whose plan "See plans" opens. Defaults to the user's first store.
 */
export function useUpgradePrompt(storePublicId?: string) {
  const { user } = useAuth();
  const open = useUpgradeDialogStore((state) => state.open);
  const target = storePublicId ?? user?.stores?.[0]?.publicId;

  return useCallback(
    (title: string, message: string) => open({ title, message, storePublicId: target }),
    [open, target],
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
        showUpgrade("Plan limit reached", error.message);
        return true;
      }
      if (error.code === FEATURE_NOT_AVAILABLE) {
        showUpgrade("Not on your plan", error.message);
        return true;
      }
      if (error.code === ORDER_LOCKED) {
        showUpgrade("This order is locked", error.message);
        return true;
      }
      return false;
    },
    [showUpgrade],
  );
}
