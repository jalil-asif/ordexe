"use client";

import React from "react";
import { Search } from "lucide-react";
import { Input } from "@ordexe/ui/components/input";
import { useProductFilterStore } from "@/store/use-product-filter-store";

export function ProductsSearch() {
  const { searchQuery, setSearchQuery } = useProductFilterStore();

  return (
    <div className="relative flex-1 min-w-0">
      <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground pointer-events-none" />
      <Input
        value={searchQuery}
        onChange={(e) => setSearchQuery(e.target.value)}
        placeholder="Search by product, variant names or SKU"
        className="pl-9 w-full"
      />
    </div>
  );
}
