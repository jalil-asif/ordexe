"use client";

import { Badge } from "@ordexe/ui/components/badge";
import type { StoreRole } from "@/types/team";

export const ROLE_LABELS: Record<StoreRole, string> = {
  admin: "Admin",
  staff: "Staff",
  viewer: "Viewer",
};

export function RoleBadge({ role }: { role: StoreRole }) {
  return (
    <Badge variant="outline" className="text-[10px] font-bold uppercase">
      {ROLE_LABELS[role]}
    </Badge>
  );
}

export function OwnerBadge() {
  return (
    <Badge variant="secondary" className="text-[10px] font-bold uppercase">
      Owner
    </Badge>
  );
}
