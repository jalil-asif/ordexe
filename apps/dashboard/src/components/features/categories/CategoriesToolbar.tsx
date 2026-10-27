"use client";

import { Search, ArrowUpDown } from "lucide-react";
import { Input } from "@ordexe/ui/components/input";
import { Button } from "@ordexe/ui/components/button";
import { Tabs, TabsList, TabsTrigger } from "@ordexe/ui/components/tabs";

export const CATEGORY_TAB = {
  ALL: "all",
  ACTIVE: "active",
  INACTIVE: "inactive",
} as const;

export type CategoryTab = (typeof CATEGORY_TAB)[keyof typeof CATEGORY_TAB];

interface CategoriesToolbarProps {
  searchQuery: string;
  onSearchChange: (value: string) => void;
  onSortClick?: () => void;
  activeTab: CategoryTab;
  onTabChange: (tab: CategoryTab) => void;
  counts: {
    all: number;
    active: number;
    inactive: number;
  };
}

export function CategoriesToolbar({
  searchQuery,
  onSearchChange,
  onSortClick,
  activeTab,
  onTabChange,
  counts,
}: CategoriesToolbarProps) {
  return (
    <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-4 p-4 bg-card border-b border-border">
      {/* Tabs on Left */}
      <Tabs
        value={activeTab}
        onValueChange={(val) => onTabChange(val as CategoryTab)}
        className="w-full lg:w-auto"
      >
        <TabsList className="px-3 w-full">
          <TabsTrigger value={CATEGORY_TAB.ALL}>
            <span>All</span>
            <span className="text-[10px] font-mono bg-background/80 px-1.5 py-0.5 rounded-full border border-border/60 text-foreground">
              {counts.all}
            </span>
          </TabsTrigger>
          <TabsTrigger value={CATEGORY_TAB.ACTIVE}>
            <span>Active</span>
            <span className="text-[10px] font-mono bg-background/80 px-1.5 py-0.5 rounded-full border border-border/60 text-foreground">
              {counts.active}
            </span>
          </TabsTrigger>
          <TabsTrigger value={CATEGORY_TAB.INACTIVE}>
            <span>Inactive</span>
            <span className="text-[10px] font-mono bg-background/80 px-1.5 py-0.5 rounded-full border border-border/60 text-foreground">
              {counts.inactive}
            </span>
          </TabsTrigger>
        </TabsList>
      </Tabs>

      {/* Search and Action Controls on Right */}
      <div className="flex items-center gap-2.5 shrink-0 w-full lg:w-auto">
        <div className="relative flex-1 lg:w-72 xl:w-80">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground pointer-events-none" />
          <Input
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search categories by name, slug..."
            className="pl-9 w-full h-10 text-sm"
          />
        </div>

        <Button
          type="button"
          variant="outline"
          size="icon"
          onClick={onSortClick}
          aria-label="Sort categories"
          className="size-10 shrink-0 cursor-pointer"
        >
          <ArrowUpDown className="size-4" />
        </Button>
      </div>
    </div>
  );
}
