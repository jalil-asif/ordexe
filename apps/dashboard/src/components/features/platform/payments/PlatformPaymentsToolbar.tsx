"use client";

import { Search } from "lucide-react";
import { Input } from "@ordexe/ui/components/input";
import { cn } from "@ordexe/ui/lib/utils";
import {
  PAYMENT_REQUEST_STATUS,
  type PaymentRequestStatus,
} from "@/types/billing";

export type StatusFilter = PaymentRequestStatus | "all";

const STATUS_TABS: { label: string; value: StatusFilter }[] = [
  { label: "Pending", value: PAYMENT_REQUEST_STATUS.PENDING },
  { label: "Approved", value: PAYMENT_REQUEST_STATUS.APPROVED },
  { label: "Rejected", value: PAYMENT_REQUEST_STATUS.REJECTED },
  { label: "Canceled", value: PAYMENT_REQUEST_STATUS.CANCELED },
  { label: "All", value: "all" },
];

interface PlatformPaymentsToolbarProps {
  search: string;
  onSearchChange: (value: string) => void;
  status: StatusFilter;
  onStatusChange: (value: StatusFilter) => void;
}

export function PlatformPaymentsToolbar({
  search,
  onSearchChange,
  status,
  onStatusChange,
}: PlatformPaymentsToolbarProps) {
  return (
    <div className="flex flex-col gap-4 border-b border-border p-4 bg-background">
      <div className="relative">
        <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
        <Input
          type="search"
          aria-label="Search payment requests"
          placeholder="Search by TrxID, sender number, store name or slug"
          className="pl-9 w-full"
          value={search}
          onChange={(event) => onSearchChange(event.target.value)}
        />
      </div>
      <div role="tablist" aria-label="Status" className="flex flex-wrap items-center gap-2">
        {STATUS_TABS.map((tab) => {
          const isActive = tab.value === status;
          return (
            <button
              key={tab.value}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => onStatusChange(tab.value)}
              className={cn(
                "px-2 py-0.5 text-sm font-medium rounded-full transition-colors",
                isActive
                  ? "bg-secondary text-secondary-foreground"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground",
              )}
            >
              {tab.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
