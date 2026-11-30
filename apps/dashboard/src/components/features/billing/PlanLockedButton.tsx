"use client";

import type { ReactNode } from "react";
import { Lock } from "lucide-react";
import { Button } from "@ordexe/ui/components/button";
import { cn } from "@ordexe/ui/lib/utils";
import { useUpgradePrompt } from "@/hooks/use-plan-limit-handler";

interface PlanLockedButtonProps {
  storePublicId: string;
  /** What the dialog says isn't on the plan, e.g. "CSV import & export isn't included in your current plan." */
  message: string;
  title?: string;
  className?: string;
  children: ReactNode;
}

/**
 * An action the store's plan doesn't include: shown, with a lock, and
 * clicking it opens the upgrade dialog instead.
 */
export function PlanLockedButton({
  storePublicId,
  message,
  title = "Not on your plan",
  className,
  children,
}: PlanLockedButtonProps) {
  const showUpgrade = useUpgradePrompt(storePublicId);
  return (
    <Button
      type="button"
      variant="outline"
      size="sm"
      className={cn("gap-1.5 text-muted-foreground", className)}
      onClick={() => showUpgrade(title, message)}
    >
      <Lock className="size-3.5" />
      {children}
    </Button>
  );
}
