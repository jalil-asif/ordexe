"use client";

import React, { useState } from "react";
import { Filter, X, ChevronDown, ChevronUp } from "lucide-react";
import { Input } from "@ordexe/ui/components/input";
import { Button } from "@ordexe/ui/components/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@ordexe/ui/components/sheet";
import { Checkbox } from "@ordexe/ui/components/checkbox";
import { useCategories } from "@/hooks/use-categories";
import { useProductFilterStore } from "@/store/use-product-filter-store";
import { PRODUCT_TYPE, type ProductType, PRODUCT_VISIBILITY } from "@ordexe/shared/types/product";

interface ProductsFilterProps {
  storePublicId: string;
}

function FilterSection({
  title,
  defaultOpen = true,
  children,
}: {
  title: string;
  defaultOpen?: boolean;
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="border-b border-border/60 py-4 last:border-0">
      <Button
        type="button"
        variant="ghost"
        onClick={() => setOpen(!open)}
        className="w-full justify-between p-0 h-auto font-medium hover:bg-transparent"
      >
        <span>{title}</span>
        {open ? (
          <ChevronUp className="size-4 text-muted-foreground" />
        ) : (
          <ChevronDown className="size-4 text-muted-foreground" />
        )}
      </Button>
      {open && <div className="mt-3 space-y-2.5 pt-1">{children}</div>}
    </div>
  );
}

export function ProductsFilter({ storePublicId }: ProductsFilterProps) {
  const { categories } = useCategories(storePublicId);
  const {
    selectedCategories,
    selectedVisibility,
    selectedTypes,
    selectedTags,
    setSelectedCategories,
    setSelectedVisibility,
    setSelectedTypes,
    setSelectedTags,
    resetFilters,
  } = useProductFilterStore();

  const [filterOpen, setFilterOpen] = useState(false);
  const [tagInput, setTagInput] = useState("");

  const activeFilterCount =
    selectedCategories.length +
    selectedVisibility.length +
    selectedTypes.length +
    selectedTags.length;

  const toggleItem = (
    list: string[],
    item: string,
    onChange: (val: string[]) => void,
  ) => {
    if (list.includes(item)) {
      onChange(list.filter((i) => i !== item));
    } else {
      onChange([...list, item]);
    }
  };

  const handleAddTag = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" && tagInput.trim()) {
      e.preventDefault();
      const newTag = tagInput.trim();
      if (!selectedTags.includes(newTag)) {
        setSelectedTags([...selectedTags, newTag]);
      }
      setTagInput("");
    }
  };

  return (
    <>
      {/* Filter Button */}
      <Button
        type="button"
        variant="ghost"
        size="icon"
        onClick={() => setFilterOpen(true)}
        aria-label="Filter products"
        className="relative"
      >
        <Filter className="size-4" />
        {activeFilterCount > 0 && (
          <span className="absolute -top-1 -right-1 size-4 bg-primary text-primary-foreground text-[10px] rounded-full flex items-center justify-center font-bold">
            {activeFilterCount}
          </span>
        )}
      </Button>

      {/* More Filters Sheet / Drawer */}
      <Sheet open={filterOpen} onOpenChange={setFilterOpen}>
        <SheetContent
          side="right"
          className="w-full sm:max-w-md p-0 flex flex-col bg-background"
        >
          <SheetHeader className="p-6 border-b border-border flex flex-row items-center justify-between space-y-0">
            <SheetTitle className="text-lg font-semibold">
              More filters
            </SheetTitle>
          </SheetHeader>

          <div className="flex-1 overflow-y-auto px-6 py-2">
            {/* Category Section */}
            <FilterSection title="Category" defaultOpen={true}>
              {categories.length === 0 ? (
                <p className="text-xs text-muted-foreground py-1">
                  No categories available
                </p>
              ) : (
                <div className="space-y-2.5 max-h-48 overflow-y-auto pr-2">
                  {categories.map((cat) => (
                    <label
                      key={cat.id}
                      className="flex items-center gap-3 py-1 cursor-pointer text-sm font-medium text-foreground/90 hover:text-foreground select-none"
                    >
                      <Checkbox
                        checked={selectedCategories.includes(cat.publicId)}
                        onCheckedChange={() =>
                          toggleItem(
                            selectedCategories,
                            cat.publicId,
                            setSelectedCategories,
                          )
                        }
                      />
                      <span>{cat.name}</span>
                    </label>
                  ))}
                </div>
              )}
            </FilterSection>

            {/* Visibility Section */}
            <FilterSection title="Visibility" defaultOpen={true}>
              <label className="flex items-center gap-3 py-1 cursor-pointer text-sm font-medium text-foreground/90 hover:text-foreground select-none">
                <Checkbox
                  checked={selectedVisibility.includes(PRODUCT_VISIBILITY.VISIBLE)}
                  onCheckedChange={() =>
                    toggleItem(
                      selectedVisibility,
                      PRODUCT_VISIBILITY.VISIBLE,
                      setSelectedVisibility,
                    )
                  }
                />
                <span>Visible</span>
              </label>
              <label className="flex items-center gap-3 py-1 cursor-pointer text-sm font-medium text-foreground/90 hover:text-foreground select-none">
                <Checkbox
                  checked={selectedVisibility.includes(PRODUCT_VISIBILITY.HIDDEN)}
                  onCheckedChange={() =>
                    toggleItem(
                      selectedVisibility,
                      PRODUCT_VISIBILITY.HIDDEN,
                      setSelectedVisibility,
                    )
                  }
                />
                <span>Hidden</span>
              </label>
              <label className="flex items-center gap-3 py-1 cursor-pointer text-sm font-medium text-foreground/90 hover:text-foreground select-none">
                <Checkbox
                  checked={selectedVisibility.includes(PRODUCT_VISIBILITY.SOLD_OUT)}
                  onCheckedChange={() =>
                    toggleItem(
                      selectedVisibility,
                      PRODUCT_VISIBILITY.SOLD_OUT,
                      setSelectedVisibility,
                    )
                  }
                />
                <span>Sold Out</span>
              </label>
            </FilterSection>

            {/* Product Type Section */}
            <FilterSection title="Product Type" defaultOpen={true}>
              {(
                [
                  { label: "Physical", val: PRODUCT_TYPE.PHYSICAL },
                  { label: "Digital", val: PRODUCT_TYPE.DIGITAL },
                  { label: "Subscription", val: PRODUCT_TYPE.SUBSCRIPTION },
                  { label: "Booking", val: PRODUCT_TYPE.BOOKING },
                  { label: "Others", val: PRODUCT_TYPE.OTHERS },
                ] as { label: string; val: ProductType }[]
              ).map((type) => (
                <label
                  key={type.val}
                  className="flex items-center gap-3 py-1 cursor-pointer text-sm font-medium text-foreground/90 hover:text-foreground select-none"
                >
                  <Checkbox
                    checked={selectedTypes.includes(type.val)}
                    onCheckedChange={() =>
                      toggleItem(selectedTypes, type.val, setSelectedTypes)
                    }
                  />
                  <span>{type.label}</span>
                </label>
              ))}
            </FilterSection>

            {/* Tags Section */}
            <FilterSection title="Tags" defaultOpen={true}>
              <div className="space-y-3">
                <Input
                  value={tagInput}
                  onChange={(e) => setTagInput(e.target.value)}
                  onKeyDown={handleAddTag}
                  placeholder="Type tag & press Enter to filter..."
                  className="h-9 text-xs"
                />
                {selectedTags.length ? (
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {selectedTags.map((tag) => (
                      <span
                        key={tag}
                        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-secondary text-secondary-foreground text-xs font-medium"
                      >
                        <span>{tag}</span>
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          onClick={() =>
                            setSelectedTags(
                              selectedTags.filter((t) => t !== tag),
                            )
                          }
                          className="size-4 p-0 hover:bg-transparent hover:text-destructive"
                        >
                          <X className="size-3" />
                        </Button>
                      </span>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-muted-foreground">
                    No tag filters applied.
                  </p>
                )}
              </div>
            </FilterSection>
          </div>

          <div className="p-6 border-t border-border bg-card mt-auto">
            <Button
              type="button"
              variant="outline"
              className="w-full"
              onClick={() => {
                resetFilters();
                setFilterOpen(false);
              }}
            >
              Clear all filters
            </Button>
          </div>
        </SheetContent>
      </Sheet>
    </>
  );
}
