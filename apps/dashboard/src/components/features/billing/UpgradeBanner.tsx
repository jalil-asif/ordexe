"use client";

import { Gem } from "lucide-react";
import { Button } from "@ordexe/ui/components/button";
import { cn } from "@ordexe/ui/lib/utils";
import { useUpgradePrompt } from "@/hooks/use-plan-limit-handler";
import { useUpgradeTarget } from "@/hooks/use-plans";
import { useStoreMemberRole } from "@/hooks/use-team";
import type { UpgradeReason } from "@/store/use-upgrade-dialog-store";
import type { SubscriptionFeatureKey } from "@/types/subscription";
import { UPGRADE_COPY } from "./upgrade-copy";

interface UpgradeBannerProps {
  storePublicId: string;
  feature: SubscriptionFeatureKey;
  /** What the plan adds, after its name. The feature's own title when left out. */
  message?: string;
  /** A counted limit that is used up: the plans dialog shows it. */
  usage?: UpgradeReason["usage"];
  className?: string;
}

/**
 * Said where a feature is locked: the cheapest plan with more of it, and a
 * button that opens the plans. Shows nothing once the store's plan has the
 * most, or while who is asking is still loading. Only the owner changes the
 * plan, so anyone else is told to ask them.
 */
export function UpgradeBanner({ storePublicId, feature, message, usage, className }: UpgradeBannerProps) {
  const target = useUpgradeTarget(storePublicId, feature);
  const { data: membership } = useStoreMemberRole(storePublicId);
  const showUpgrade = useUpgradePrompt(storePublicId);
  if (!target || !membership) return null;

  return (
    <div
      className={cn(
        "flex flex-col items-start gap-3 rounded-xl bg-primary/8 px-4 py-3 sm:flex-row sm:items-center sm:justify-between print:hidden",
        className,
      )}
    >
      <div className="flex min-w-0 items-start gap-2.5">
        <Gem className="mt-0.5 size-4 shrink-0 text-primary" />
        <p className="flex flex-wrap gap-x-2 text-sm leading-5">
          <span className="font-semibold text-primary">
            {membership.isOwner ? `Upgrade to ${target.name}` : `Ask the store owner to upgrade to ${target.name}`}
          </span>
          <span className="text-muted-foreground">{message ?? UPGRADE_COPY[feature]?.title}</span>
        </p>
      </div>
      {membership.isOwner && (
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="shrink-0 bg-background"
          onClick={() => showUpgrade({ feature, usage })}
        >
          Upgrade
        </Button>
      )}
    </div>
  );
}
