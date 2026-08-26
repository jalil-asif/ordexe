"use client";

import { Badge } from "@/components/ui/badge";
import type { StoreRole } from "@/types/team";

const ROLE_LABELS: Record<StoreRole, string> = {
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
