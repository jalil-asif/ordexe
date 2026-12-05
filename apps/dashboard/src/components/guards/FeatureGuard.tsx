"use client";

import { useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { useFeatureEnabled } from "@/hooks/use-billing";
import { useUpgradePrompt } from "@/hooks/use-plan-limit-handler";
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

  useEffect(() => {
    if (enabled !== false) return;
    showUpgrade({ feature });
    router.replace(`/admin/stores/${storeId}`);
  }, [enabled, feature, showUpgrade, router, storeId]);

  // Nothing while the plan loads (undefined) or while leaving (false).
  if (!enabled) return null;
  return children;
}
