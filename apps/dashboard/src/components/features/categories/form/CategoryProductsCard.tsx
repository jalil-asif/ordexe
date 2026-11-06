/* eslint-disable @next/next/no-img-element */
"use client";

import React, { useState, useMemo } from "react";
import { PackageOpen, Search, Check, X } from "lucide-react";
import { Input } from "@ordexe/ui/components/input";
import { Checkbox } from "@ordexe/ui/components/checkbox";
import { Badge } from "@ordexe/ui/components/badge";
import { Button } from "@ordexe/ui/components/button";
import { Skeleton } from "@ordexe/ui/components/skeleton";
import { useProducts } from "@/hooks/use-products";

interface CategoryProductsCardProps {
  storePublicId: string;
  selectedIds: number[];
  onChange: (ids: number[]) => void;
}

export function CategoryProductsCard({
  storePublicId,
  selectedIds = [],
  onChange,
}: CategoryProductsCardProps) {
  const { products, isLoading } = useProducts(storePublicId, { limit: 1000 });
  const [search, setSearch] = useState("");

  const filteredProducts = useMemo(() => {
    if (!search.trim()) return products;
    const q = search.toLowerCase();
    return products.filter((p) => {
      const matchName = p.name.toLowerCase().includes(q);
      const matchSku = p.sku?.toLowerCase().includes(q) ?? false;
      return matchName || matchSku;
    });
  }, [products, search]);

  const handleToggle = (id: number, checked: boolean) => {
    if (checked) {
      if (!selectedIds.includes(id)) {
        onChange([...selectedIds, id]);
      }
    } else {
      onChange(selectedIds.filter((item) => item !== id));
    }
  };

  const handleSelectAllFiltered = () => {
    const filteredIds = filteredProducts.map((p) => p.id);
    const combined = Array.from(new Set([...selectedIds, ...filteredIds]));
    onChange(combined);
  };

  const handleClearFiltered = () => {
    const filteredIds = new Set(filteredProducts.map((p) => p.id));
    onChange(selectedIds.filter((id) => !filteredIds.has(id)));
  };

  return (
    <div className="rounded-2xl border border-border bg-card p-6 shadow-2xs space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="space-y-1">
          <h2 className="text-base font-semibold text-foreground tracking-tight">
            Assigned products
          </h2>
          <p className="text-xs text-muted-foreground">
            Select which products will be listed under this category.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Badge
            variant="secondary"
            className="font-mono text-xs font-semibold px-2.5 py-0.5"
          >
            {selectedIds.length} assigned
          </Badge>
          {selectedIds.length && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => onChange([])}
              className="h-7 text-xs text-muted-foreground hover:text-destructive cursor-pointer px-2"
            >
              Clear all
            </Button>
          )}
        </div>
      </div>

      {/* Search Input & Bulk Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground pointer-events-none" />
          <Input
            placeholder="Search catalog by product name or SKU..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9 h-9 text-xs"
          />
          {search && (
            <button
              type="button"
              onClick={() => setSearch("")}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground cursor-pointer"
            >
              <X className="size-3.5" />
            </button>
          )}
        </div>

        {filteredProducts.length && (
          <div className="flex items-center gap-2 text-xs">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleSelectAllFiltered}
              className="h-8 text-xs cursor-pointer"
            >
              Select filtered ({filteredProducts.length})
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={handleClearFiltered}
              className="h-8 text-xs text-muted-foreground cursor-pointer"
            >
              Deselect filtered
            </Button>
          </div>
        )}
      </div>

      {/* Products List Container */}
      <div className="border border-border rounded-xl overflow-hidden bg-background">
        {isLoading ? (
          <div className="p-4 space-y-3">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="flex items-center gap-3 py-2">
                <Skeleton className="size-4 rounded-sm" />
                <Skeleton className="size-9 rounded-md" />
                <div className="space-y-1 flex-1">
                  <Skeleton className="h-3.5 w-40 rounded-md" />
                  <Skeleton className="h-3 w-20 rounded-md" />
                </div>
              </div>
            ))}
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="p-8 text-center text-muted-foreground flex flex-col items-center justify-center gap-2">
            <PackageOpen className="size-7 stroke-[1.5]" />
            <span className="text-xs font-medium">
              No matching products found
            </span>
          </div>
        ) : (
          <div className="max-h-95 overflow-y-auto divide-y divide-border/50">
            {filteredProducts.map((product) => {
              const isChecked = selectedIds.includes(product.id);
              const imageUrl = product.images?.[0]?.url;

              return (
                <label
                  key={product.id}
                  className={`flex items-center justify-between p-3 gap-3 cursor-pointer transition-colors ${
                    isChecked
                      ? "bg-primary/5 hover:bg-primary/10"
                      : "hover:bg-muted/40"
                  }`}
                >
                  <div className="flex items-center gap-3.5 min-w-0 flex-1">
                    <Checkbox
                      checked={isChecked}
                      onCheckedChange={(checked) =>
                        handleToggle(product.id, Boolean(checked))
                      }
                    />
                    <div className="size-9 rounded-lg border border-border bg-muted/40 flex items-center justify-center shrink-0 overflow-hidden text-muted-foreground">
                      {imageUrl ? (
                        <img
                          src={imageUrl}
                          alt={product.name}
                          className="size-full object-cover"
                        />
                      ) : (
                        <PackageOpen className="size-4 stroke-[1.8]" />
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="font-medium text-xs text-foreground truncate flex items-center gap-2">
                        <span>{product.name}</span>
                        {product.sku && (
                          <span className="font-mono text-[10px] text-muted-foreground bg-muted px-1.5 py-0.5 rounded">
                            {product.sku}
                          </span>
                        )}
                      </div>
                      <div className="text-[11px] text-muted-foreground mt-0.5">
                        Price:{" "}
                        <span className="font-semibold text-foreground">
                          ${product.price}
                        </span>
                        {product.stock !== undefined && (
                          <span className="ml-2">Stock: {product.stock}</span>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="shrink-0">
                    {isChecked ? (
                      <Badge className="bg-primary/15 text-primary border-primary/20 text-[10px] gap-1 font-semibold">
                        <Check className="size-3" />
                        <span>Assigned</span>
                      </Badge>
                    ) : (
                      <span className="text-[11px] text-muted-foreground font-medium px-2 py-1 rounded hover:bg-muted transition-colors">
                        Assign
                      </span>
                    )}
                  </div>
                </label>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
