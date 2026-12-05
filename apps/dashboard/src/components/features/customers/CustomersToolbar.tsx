"use client";

import { useState } from "react";
import { useCustomerFilterStore } from "@/store/use-customer-filter-store";
import { Search, TagIcon } from "lucide-react";
import { Input } from "@ordexe/ui/components/input";
import { Button } from "@ordexe/ui/components/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@ordexe/ui/components/popover";
import { UpgradeBanner } from "@/components/features/billing/UpgradeBanner";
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
  const { searchQuery, setSearchQuery, tags, setTags } =
    useCustomerFilterStore();
  // A click on a locked Export shows the banner here, not a dialog.
  const [exportLocked, setExportLocked] = useState(false);

  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchQuery(e.target.value);
  };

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
          <CsvActionButton
            storePublicId={storePublicId}
            action="export"
            onClick={onExportClick}
            onLocked={() => setExportLocked(true)}
          />
        </div>
      </div>

      {exportLocked && <UpgradeBanner storePublicId={storePublicId} feature="csv-export" />}

      <div className="flex items-center gap-2">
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
