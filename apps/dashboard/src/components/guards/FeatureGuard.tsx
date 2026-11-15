"use client";

import { useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { useFeatureEnabled } from "@/hooks/use-billing";
import { useUpgradePrompt } from "@/hooks/use-plan-limit-handler";
import { SUBSCRIPTION_FEATURES } from "@/data/subscription-plans";
import type { SubscriptionFeatureKey } from "@/types/subscription";

/**
 * A plan feature's pages opened by URL on a plan without it: back to the
 * store's dashboard, with the upgrade dialog saying why. The API refuses
 * them too.
 */
export function FeatureGuard({
  feature,
  children,
}: {
  feature: SubscriptionFeatureKey;
  children: React.ReactNode;
}) {
  const { storeId } = useParams<{ storeId: string }>();
  const router = useRouter();
  const enabled = useFeatureEnabled(storeId, feature);
  const showUpgrade = useUpgradePrompt(storeId);
  const name = SUBSCRIPTION_FEATURES.find((item) => item.key === feature)?.name ?? "This feature";

  useEffect(() => {
    if (enabled !== false) return;
    showUpgrade("Not on your plan", `${name} isn't included in your current plan.`);
    router.replace(`/admin/stores/${storeId}`);
  }, [enabled, name, showUpgrade, router, storeId]);

  // Nothing while the plan loads (undefined) or while leaving (false).
  if (!enabled) return null;
  return children;
}
