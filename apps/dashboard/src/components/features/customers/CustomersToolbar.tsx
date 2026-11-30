"use client";

import { useCustomerFilterStore } from "@/store/use-customer-filter-store";
import { Search, TagIcon } from "lucide-react";
import { Input } from "@ordexe/ui/components/input";
import { Button } from "@ordexe/ui/components/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@ordexe/ui/components/popover";
import { CsvActionButton } from "@/components/features/csv/CsvActionButton";
import { TagFilterList } from "@/components/features/tags/TagFilterList";
import { TAG_TYPE } from "@ordexe/shared/types/tag";

interface CustomersToolbarProps {
  storePublicId: string;
  onExportClick?: () => void;
  onImportClick?: () => void;
}

export function CustomersToolbar({
  storePublicId,
  onExportClick,
  onImportClick,
}: CustomersToolbarProps) {
  const { searchQuery, setSearchQuery, isWholesale, setIsWholesale, tags, setTags } =
    useCustomerFilterStore();

  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchQuery(e.target.value);
  };

  const TABS = [
    { label: "All", value: "ALL" },
    { label: "Retail", value: "RETAIL" },
    { label: "Wholesale", value: "WHOLESALE" },
  ];

  return (
    <div className="flex flex-col gap-4 border-b border-border p-4 bg-background">
      <div className="flex items-center gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search by name, phone, or referral code"
            className="pl-9"
            value={searchQuery}
            onChange={handleSearch}
          />
        </div>
        <div className="ml-auto flex items-center gap-2">
          <CsvActionButton storePublicId={storePublicId} action="history" />
          <CsvActionButton storePublicId={storePublicId} action="import" onClick={onImportClick} />
          <CsvActionButton storePublicId={storePublicId} action="export" onClick={onExportClick} />
        </div>
      </div>

      <div className="flex items-center gap-2">
        {TABS.map((tab) => {
          const isActive =
            (tab.value === "ALL" && isWholesale === undefined) ||
            (tab.value === "RETAIL" && isWholesale === false) ||
            (tab.value === "WHOLESALE" && isWholesale === true);

          return (
            <button
              key={tab.value}
              onClick={() => {
                if (tab.value === "ALL") setIsWholesale(undefined);
                else if (tab.value === "RETAIL") setIsWholesale(false);
                else if (tab.value === "WHOLESALE") setIsWholesale(true);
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

        <Popover>
          <PopoverTrigger asChild>
            <Button variant="ghost" size="sm" className="ml-auto gap-1.5">
              <TagIcon className="size-4" />
              Tags{tags.length > 0 && ` (${tags.length})`}
            </Button>
          </PopoverTrigger>
          <PopoverContent align="end" className="w-60 p-2">
            <TagFilterList
              storePublicId={storePublicId}
              type={TAG_TYPE.CUSTOMER}
              selected={tags}
              onChange={setTags}
            />
          </PopoverContent>
        </Popover>
      </div>
    </div>
  );
}
