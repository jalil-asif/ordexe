"use client";

import React from "react";
import { ArrowUpDown } from "lucide-react";
import { Button } from "@ordexe/ui/components/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@ordexe/ui/components/dropdown-menu";
import { useProductFilterStore } from "@/store/use-product-filter-store";

export function ProductsSort() {
  const { sortBy, sortOrder, setSort } = useProductFilterStore();

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          aria-label="Sort products"
        >
          <ArrowUpDown className="size-4" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-52">
        <DropdownMenuRadioGroup
          value={sortBy}
          onValueChange={(val) => setSort(val, sortOrder)}
        >
          <DropdownMenuRadioItem value="name">Title</DropdownMenuRadioItem>
          <DropdownMenuRadioItem value="createdAt">
            Created Date
          </DropdownMenuRadioItem>
          <DropdownMenuRadioItem value="updatedAt">
            Updated Date
          </DropdownMenuRadioItem>
          <DropdownMenuRadioItem value="stock">
            Inventory Stock
          </DropdownMenuRadioItem>
        </DropdownMenuRadioGroup>

        <DropdownMenuSeparator />

        <DropdownMenuRadioGroup
          value={sortOrder}
          onValueChange={(val) => setSort(sortBy, val as "ASC" | "DESC")}
        >
          <DropdownMenuRadioItem value="ASC">
            Low to high
          </DropdownMenuRadioItem>
          <DropdownMenuRadioItem value="DESC">
            High to low
          </DropdownMenuRadioItem>
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
