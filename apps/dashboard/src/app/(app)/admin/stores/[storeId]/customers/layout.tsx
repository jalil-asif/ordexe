import type { ReactNode } from "react";
import { Access } from "@/components/guards/Access";
import { Permission } from "@/lib/permissions";

/** Customer records need customers.read; the API enforces the same rule. */
export default function CustomersLayout({ children }: { children: ReactNode }) {
  return <Access read={Permission.CUSTOMERS_READ}>{children}</Access>;
}
