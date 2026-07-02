"use client";

import React from "react";
import { Search } from "lucide-react";

interface StoreListFilterProps {
  searchQuery: string;
  onSearchChange: (value: string) => void;
}

export function StoreListFilter({
  searchQuery,
  onSearchChange,
}: StoreListFilterProps) {
  return (
    <div className="relative max-w-sm">
      <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
      <input
        type="text"
        placeholder="Search stores by name or category..."
        value={searchQuery}
        onChange={(e) => onSearchChange(e.target.value)}
        className="w-full h-10 pl-9 pr-4 rounded-md border border-border bg-card text-sm text-card-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all"
      />
    </div>
  );
}
