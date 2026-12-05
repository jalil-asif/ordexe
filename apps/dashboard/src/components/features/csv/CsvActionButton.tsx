"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { Download, History, Upload } from "lucide-react";
import { Button } from "@ordexe/ui/components/button";
import { useFeatureEnabled } from "@/hooks/use-billing";
import { PlanLockedButton } from "@/components/features/billing/PlanLockedButton";
import { useStoreMemberRole } from "@/hooks/use-team";
import { cn } from "@ordexe/ui/lib/utils";
import { STORE_ROLE } from "@/types/team";

type CsvAction = "import" | "export" | "history";

interface CsvActionButtonProps {
  storePublicId: string;
  action: CsvAction;
  onClick?: () => void;
  /** Runs when the plan locks it, instead of opening the upgrade dialog. */
  onLocked?: () => void;
  className?: string;
}

const LABELS: Record<CsvAction, { label: string; icon: ReactNode }> = {
  import: { label: "Import", icon: <Upload className="size-3.5" /> },
  export: { label: "Export", icon: <Download className="size-3.5" /> },
  history: { label: "History", icon: <History className="size-3.5" /> },
};

/**
 * Import/Export button (or the History link) gated like the API: exports are
 * admin-only, imports and history admin or staff, and each needs its plan feature (export, or import for import and history). Hidden for
 * roles without access; locked on plans without it, opening the upgrade dialog
 * (or running `onLocked`).
 */
export function CsvActionButton({
  storePublicId,
  action,
  onClick,
  onLocked,
  className,
}: CsvActionButtonProps) {
  const { data: membership } = useStoreMemberRole(storePublicId);
  const feature = action === "export" ? "csv-export" : "csv-import";
  const csvEnabled = useFeatureEnabled(storePublicId, feature);

  if (!membership) return null;
  const isAdmin = membership.isOwner || membership.role === STORE_ROLE.ADMIN;
  const allowedByRole =
    action === "export" ? isAdmin : isAdmin || membership.role === STORE_ROLE.STAFF;
  if (!allowedByRole) return null;

  const { label, icon } = LABELS[action];

  // History is a link; locked below, like the others, on plans without CSV.
  if (action === "history" && csvEnabled !== false) {
    return (
      <Button variant="ghost" size="sm" asChild className={cn("gap-1.5", className)}>
        <Link href={`/admin/stores/${storePublicId}/imports`}>
          {icon}
          <span>{label}</span>
        </Link>
      </Button>
    );
  }

  // Enabled while entitlements load; the API enforces the plan either way.
  if (csvEnabled !== false) {
    return (
      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={onClick}
        className={cn("gap-1.5", className)}
      >
        {icon}
        <span>{label}</span>
      </Button>
    );
  }

  return (
    <PlanLockedButton
      storePublicId={storePublicId}
      feature={feature}
      onLocked={onLocked}
      className={className}
    >
      <span>{label}</span>
    </PlanLockedButton>
  );
}
