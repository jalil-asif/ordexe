"use client";

import { useState } from "react";
import { ChevronUp, ChevronDown } from "lucide-react";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@ordexe/ui/components/sheet";
import { Button } from "@ordexe/ui/components/button";
import { Label } from "@ordexe/ui/components/label";
import { RadioGroup, RadioGroupItem } from "@ordexe/ui/components/radio-group";
import type { DiscountType, DiscountAppliesTo, DiscountFilterStatus } from "@/types/discount";
import { DISCOUNT_TYPE, DISCOUNT_APPLIES_TO, DISCOUNT_FILTER_STATUS } from "@/types/discount";

export interface DiscountFilters {
  status: DiscountFilterStatus;
  type: "all" | DiscountType;
  applyType: "all" | DiscountAppliesTo;
}

interface DiscountFilterSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  filters: DiscountFilters;
  onFilterChange: (filters: DiscountFilters) => void;
  onClearFilters: () => void;
}

export function DiscountFilterSheet({
  open,
  onOpenChange,
  filters,
  onFilterChange,
  onClearFilters,
}: DiscountFilterSheetProps) {
  const [openSections, setOpenSections] = useState({
    status: true,
    type: true,
    applyType: true,
  });

  const toggleSection = (section: keyof typeof openSections) => {
    setOpenSections((prev) => ({ ...prev, [section]: !prev[section] }));
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side="right"
        className="sm:max-w-md flex flex-col justify-between overflow-y-auto p-6"
      >
        <div className="space-y-6">
          {/* Header matching screenshot: More filters with X close */}
          <SheetHeader className="p-0 flex-row items-center justify-between space-y-0 border-b border-border/40 pb-4">
            <SheetTitle className="text-lg font-heading font-semibold text-foreground tracking-tight">
              More filters
            </SheetTitle>
          </SheetHeader>

          <div className="divide-y divide-border/60">
            {/* 1. Status Section */}
            <div className="py-4 first:pt-0">
              <button
                type="button"
                onClick={() => toggleSection("status")}
                className="flex items-center justify-between w-full text-left font-heading font-medium text-sm text-foreground py-1 cursor-pointer"
              >
                <span>Status</span>
                {openSections.status ? (
                  <ChevronUp className="size-4 text-muted-foreground" />
                ) : (
                  <ChevronDown className="size-4 text-muted-foreground" />
                )}
              </button>

              {openSections.status && (
                <RadioGroup
                  value={filters.status === DISCOUNT_FILTER_STATUS.ALL ? "" : filters.status}
                  onValueChange={(val) =>
                    onFilterChange({
                      ...filters,
                      status: val as DiscountFilterStatus,
                    })
                  }
                  className="space-y-2 pt-3"
                >
                  {[
                    { id: DISCOUNT_FILTER_STATUS.ACTIVE, label: "Active" },
                    { id: DISCOUNT_FILTER_STATUS.INACTIVE, label: "Inactive" },
                  ].map((item) => {
                    const selected = filters.status === item.id;
                    return (
                      <div key={item.id} className="flex items-center gap-3">
                        <RadioGroupItem
                          value={item.id}
                          id={`filter-status-${item.id}`}
                          onClick={(e) => {
                            if (selected) {
                              e.preventDefault();
                              onFilterChange({ ...filters, status: DISCOUNT_FILTER_STATUS.ALL });
                            }
                          }}
                          className="cursor-pointer"
                        />
                        <Label
                          htmlFor={`filter-status-${item.id}`}
                          onClick={(e) => {
                            if (selected) {
                              e.preventDefault();
                              onFilterChange({ ...filters, status: DISCOUNT_FILTER_STATUS.ALL });
                            }
                          }}
                          className="text-sm text-foreground/90 font-normal cursor-pointer"
                        >
                          {item.label}
                        </Label>
                      </div>
                    );
                  })}
                </RadioGroup>
              )}
            </div>

            {/* 2. Type Section */}
            <div className="py-4">
              <button
                type="button"
                onClick={() => toggleSection("type")}
                className="flex items-center justify-between w-full text-left font-heading font-medium text-sm text-foreground py-1 cursor-pointer"
              >
                <span>Type</span>
                {openSections.type ? (
                  <ChevronUp className="size-4 text-muted-foreground" />
                ) : (
                  <ChevronDown className="size-4 text-muted-foreground" />
                )}
              </button>

              {openSections.type && (
                <RadioGroup
                  value={filters.type === DISCOUNT_FILTER_STATUS.ALL ? "" : filters.type}
                  onValueChange={(val) =>
                    onFilterChange({
                      ...filters,
                      type: val as DiscountType,
                    })
                  }
                  className="space-y-2 pt-3"
                >
                  {[
                    { id: DISCOUNT_TYPE.DISCOUNT_CODE, label: "Discount code" },
                    { id: DISCOUNT_TYPE.ORDER_VALUE, label: "Order value" },
                    { id: DISCOUNT_TYPE.FREE_DELIVERY, label: "Free delivery" },
                  ].map((item) => {
                    const selected = filters.type === item.id;
                    return (
                      <div key={item.id} className="flex items-center gap-3">
                        <RadioGroupItem
                          value={item.id}
                          id={`filter-type-${item.id}`}
                          onClick={(e) => {
                            if (selected) {
                              e.preventDefault();
                              onFilterChange({ ...filters, type: DISCOUNT_FILTER_STATUS.ALL });
                            }
                          }}
                          className="cursor-pointer"
                        />
                        <Label
                          htmlFor={`filter-type-${item.id}`}
                          onClick={(e) => {
                            if (selected) {
                              e.preventDefault();
                              onFilterChange({ ...filters, type: DISCOUNT_FILTER_STATUS.ALL });
                            }
                          }}
                          className="text-sm text-foreground/90 font-normal cursor-pointer"
                        >
                          {item.label}
                        </Label>
                      </div>
                    );
                  })}
                </RadioGroup>
              )}
            </div>

            {/* 3. Apply type Section */}
            <div className="py-4">
              <button
                type="button"
                onClick={() => toggleSection("applyType")}
                className="flex items-center justify-between w-full text-left font-heading font-medium text-sm text-foreground py-1 cursor-pointer"
              >
                <span>Apply type</span>
                {openSections.applyType ? (
                  <ChevronUp className="size-4 text-muted-foreground" />
                ) : (
                  <ChevronDown className="size-4 text-muted-foreground" />
                )}
              </button>

              {openSections.applyType && (
                <RadioGroup
                  value={filters.applyType === DISCOUNT_FILTER_STATUS.ALL ? "" : filters.applyType}
                  onValueChange={(val) =>
                    onFilterChange({
                      ...filters,
                      applyType: val as DiscountAppliesTo,
                    })
                  }
                  className="space-y-2 pt-3"
                >
                  {[
                    { id: DISCOUNT_APPLIES_TO.ORDERS, label: "Order" },
                    { id: DISCOUNT_APPLIES_TO.SPECIFIC_PRODUCTS, label: "Products" },
                    { id: DISCOUNT_APPLIES_TO.SPECIFIC_CATEGORIES, label: "Categories" },
                  ].map((item) => {
                    const selected = filters.applyType === item.id;
                    return (
                      <div key={item.id} className="flex items-center gap-3">
                        <RadioGroupItem
                          value={item.id}
                          id={`filter-apply-${item.id}`}
                          onClick={(e) => {
                            if (selected) {
                              e.preventDefault();
                              onFilterChange({ ...filters, applyType: DISCOUNT_FILTER_STATUS.ALL });
                            }
                          }}
                          className="cursor-pointer"
                        />
                        <Label
                          htmlFor={`filter-apply-${item.id}`}
                          onClick={(e) => {
                            if (selected) {
                              e.preventDefault();
                              onFilterChange({ ...filters, applyType: DISCOUNT_FILTER_STATUS.ALL });
                            }
                          }}
                          className="text-sm text-foreground/90 font-normal cursor-pointer"
                        >
                          {item.label}
                        </Label>
                      </div>
                    );
                  })}
                </RadioGroup>
              )}
            </div>
          </div>
        </div>

        {/* Bottom Clear Button matching screenshot */}
        <div className="pt-6 border-t border-border/40 mt-auto">
          <Button
            type="button"
            variant="outline"
            onClick={() => {
              onClearFilters();
              onOpenChange(false);
            }}
            className="w-full h-11 rounded-xl text-sm font-medium text-muted-foreground border-border/80 hover:bg-muted/40 hover:text-foreground cursor-pointer"
          >
            Clear all filters
          </Button>
        </div>
      </SheetContent>
    </Sheet>
  );
}
