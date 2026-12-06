"use client";

import Link from "next/link";
import { Plus } from "lucide-react";
import { Button } from "@ordexe/ui/components/button";
import { Can } from "@/components/guards/Access";
import { Permission } from "@/lib/permissions";

interface CreateOrderButtonProps {
  storePublicId: string;
  size?: "sm" | "default";
  className?: string;
}

export function CreateOrderButton({ storePublicId, size = "default", className }: CreateOrderButtonProps) {
  return (
    <Can permission={Permission.ORDERS_CREATE}>
      <Button size={size} asChild className={className}>
        <Link href={`/admin/stores/${storePublicId}/orders/new`}>
          <Plus className="size-4" />
          <span>Create order</span>
        </Link>
      </Button>
    </Can>
  );
}
