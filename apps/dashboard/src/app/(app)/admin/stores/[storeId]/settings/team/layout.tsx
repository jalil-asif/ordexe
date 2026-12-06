import type { ReactNode } from "react";
import { Access } from "@/components/guards/Access";
import { Permission } from "@/lib/permissions";

/** The team list needs members.read; the API enforces the same rule. */
export default function TeamLayout({ children }: { children: ReactNode }) {
  return <Access read={Permission.MEMBERS_READ}>{children}</Access>;
}
