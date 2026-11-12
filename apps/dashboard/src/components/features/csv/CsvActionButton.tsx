"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Download, History, Lock, Upload } from "lucide-react";
import { Button } from "@ordexe/ui/components/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "@ordexe/ui/components/tooltip";
import { useFeatureEnabled } from "@/hooks/use-billing";
import { useStoreMemberRole } from "@/hooks/use-team";
import { cn } from "@ordexe/ui/lib/utils";
import { STORE_ROLE } from "@/types/team";

type CsvAction = "import" | "export" | "history";

interface CsvActionButtonProps {
  storePublicId: string;
  action: CsvAction;
  onClick?: () => void;
  className?: string;
}

const LABELS: Record<CsvAction, { label: string; icon: ReactNode }> = {
  import: { label: "Import", icon: <Upload className="size-3.5" /> },
  export: { label: "Export", icon: <Download className="size-3.5" /> },
  history: { label: "History", icon: <History className="size-3.5" /> },
};

/**
 * Import/Export button (or the History link) gated like the API: exports are
 * admin-only, imports and history admin or staff, and both need a plan with CSV import & export. Hidden for
 * roles without access; locked on plans without it (admins can open the plan).
 */
export function CsvActionButton({
  storePublicId,
  action,
  onClick,
  className,
}: CsvActionButtonProps) {
  const router = useRouter();
  const { data: membership } = useStoreMemberRole(storePublicId);
  const csvEnabled = useFeatureEnabled(storePublicId, "csv-import-export");

  if (!membership) return null;
  const isAdmin = membership.isOwner || membership.role === STORE_ROLE.ADMIN;
  const allowedByRole =
    action === "export" ? isAdmin : isAdmin || membership.role === STORE_ROLE.STAFF;
  if (!allowedByRole) return null;

  const { label, icon } = LABELS[action];

  // The last 7 days' imports and exports; open on any plan.
  if (action === "history") {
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

  // Only admins can see the plan (billing is admin-only).
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <span className={cn("inline-flex", className)} tabIndex={isAdmin ? undefined : 0}>
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="gap-1.5 w-full text-muted-foreground"
            disabled={!isAdmin}
            onClick={() =>
              router.push(`/admin/stores/${storePublicId}/settings/billing`)
            }
          >
            <Lock className="size-3.5" />
            <span>{label}</span>
          </Button>
        </span>
      </TooltipTrigger>
      <TooltipContent>
        {isAdmin
          ? "CSV import & export is on the Business plan. Click to see your plan."
          : "CSV import & export is on the Business plan."}
      </TooltipContent>
    </Tooltip>
  );
}
