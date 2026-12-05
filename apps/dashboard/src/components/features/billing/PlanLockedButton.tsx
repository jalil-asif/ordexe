"use client";

import type { ReactNode } from "react";
import { Lock } from "lucide-react";
import { Button } from "@ordexe/ui/components/button";
import { cn } from "@ordexe/ui/lib/utils";
import { useUpgradePrompt } from "@/hooks/use-plan-limit-handler";
import type { SubscriptionFeatureKey } from "@/types/subscription";

interface PlanLockedButtonProps {
  storePublicId: string;
  /** The plan feature this action needs: the dialog says what it does and which plan has it. */
  feature: SubscriptionFeatureKey;
  /** Words of its own, for when the feature's don't fit (a locked order). */
  title?: string;
  message?: string;
  /** Runs instead of opening the dialog: for a page that says it in place, with an `UpgradeBanner`. */
  onLocked?: () => void;
  /** "default" is the solid button, for when the upgrade is the point of the screen. */
  variant?: "outline" | "default";
  size?: "sm" | "default";
  className?: string;
  children: ReactNode;
}

/**
 * An action the store's plan doesn't include: shown, with a lock, and
 * clicking it opens the upgrade dialog instead (or runs `onLocked`).
 */
export function PlanLockedButton({
  storePublicId,
  feature,
  title,
  message,
  onLocked,
  variant = "outline",
  size = "sm",
  className,
  children,
}: PlanLockedButtonProps) {
  const showUpgrade = useUpgradePrompt(storePublicId);
  return (
    <Button
      type="button"
      variant={variant}
      size={size}
      className={cn("gap-1.5", variant === "outline" && "text-muted-foreground", className)}
      onClick={onLocked ?? (() => showUpgrade({ feature, title, message }))}
    >
      <Lock className="size-3.5" />
      {children}
    </Button>
  );
}
