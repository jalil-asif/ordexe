"use client";

import { useOrderFilterStore } from "@/store/use-order-filter-store";
import { ORDER_STATUS } from "@ordexe/shared/types/order";
import { Search } from "lucide-react";
import { Input } from "@ordexe/ui/components/input";
import { CsvActionButton } from "@/components/features/csv/CsvActionButton";

interface OrdersToolbarProps {
  storePublicId: string;
  onExportClick?: () => void;
}

export function OrdersToolbar({ storePublicId, onExportClick }: OrdersToolbarProps) {
  const { searchQuery, setSearchQuery, selectedStatus, setSelectedStatus } =
    useOrderFilterStore();

  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchQuery(e.target.value);
  };

  const TABS = [
    { label: "All", value: "ALL" },
    { label: "Pending", value: ORDER_STATUS.PENDING },
    { label: "Confirmed", value: ORDER_STATUS.CONFIRMED },
    { label: "Completed", value: ORDER_STATUS.COMPLETED },
    { label: "Draft", value: ORDER_STATUS.DRAFT },
  ];

  return (
    <div className="flex flex-col gap-4 border-b border-border p-4 bg-background">
      <div className="flex items-center gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search by customer, product, order number or phone"
            className="pl-9 w-full"
            value={searchQuery}
            onChange={handleSearch}
          />
        </div>
        <div className="ml-auto flex items-center gap-2">
          <CsvActionButton storePublicId={storePublicId} action="export" onClick={onExportClick} />
        </div>
      </div>

      <div className="flex items-center gap-2">
        {TABS.map((tab) => {
          const isActive =
            (tab.value === "ALL" && selectedStatus.length === 0) ||
            selectedStatus.includes(tab.value);

          return (
            <button
              key={tab.value}
              onClick={() => {
                if (tab.value === "ALL") {
                  setSelectedStatus([]);
                } else {
                  setSelectedStatus([tab.value]);
                }
              }}
              className={`px-2 py-0.5 text-sm font-medium rounded-full transition-colors ${
                isActive
                  ? "bg-secondary text-secondary-foreground"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground"
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
