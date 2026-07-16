/* eslint-disable @next/next/no-img-element */
"use client";

import React from "react";
import Link from "next/link";
import { ShoppingBag, PackageOpen } from "lucide-react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Checkbox } from "@/components/ui/checkbox";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "sonner";
import { useUpdateProduct } from "@/hooks/use-products";
import type { Product } from "@/types/product";

interface ProductsTableProps {
  storeId: string;
  products: Product[];
  isLoading: boolean;
  selectedIds: string[];
  onSelectAll: (checked: boolean) => void;
  onSelectRow: (id: string, checked: boolean) => void;
}

export function ProductsTable({
  storeId,
  products,
  isLoading,
  selectedIds,
  onSelectAll,
  onSelectRow,
}: ProductsTableProps) {
  const { mutate: updateProduct, isPending } = useUpdateProduct({
    onSuccess: (updated) => {
      toast.success(
        updated.isSoldOut ? "Marked as Sold Out" : "Marked as In Stock",
        {
          description: `"${updated.name}" inventory status updated.`,
        }
      );
    },
    onError: (error) => {
      toast.error("Update Failed", {
        description: error.message || "Could not update product status.",
      });
    },
  });

  const handleToggleSoldOut = (product: Product) => {
    updateProduct({
      storeId,
      productId: product.id,
      payload: { isSoldOut: !product.isSoldOut },
    });
  };

  const allSelected =
    products.length > 0 && selectedIds.length === products.length;
  const someSelected =
    selectedIds.length > 0 && selectedIds.length < products.length;

  if (isLoading) {
    return (
      <div className="p-6 space-y-4">
        {[1, 2, 3, 4, 5].map((i) => (
          <div key={i} className="flex items-center justify-between gap-4 py-3 border-b border-border/60 last:border-0">
            <div className="flex items-center gap-3">
              <Skeleton className="size-4 rounded-sm" />
              <Skeleton className="size-10 rounded-full" />
              <div className="space-y-1.5">
                <Skeleton className="h-4 w-32 rounded-md" />
                <Skeleton className="h-3 w-20 rounded-md" />
              </div>
            </div>
            <Skeleton className="h-5 w-16 rounded-full" />
          </div>
        ))}
      </div>
    );
  }

  if (products.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center p-12 text-center">
        <div className="size-12 rounded-2xl bg-muted/60 flex items-center justify-center text-muted-foreground mb-3">
          <PackageOpen className="size-6" />
        </div>
        <h3 className="font-heading font-semibold text-base text-foreground">
          No products found
        </h3>
        <p className="text-xs sm:text-sm text-muted-foreground max-w-sm mt-1">
          No products match your current search query or filter criteria. Try adjusting your search term.
        </p>
      </div>
    );
  }

  return (
    <div>
      {/* ── Desktop View (<Table>) ── */}
      <div className="hidden md:block overflow-x-auto">
        <Table>
          <TableHeader className="bg-muted/30">
            <TableRow className="border-border hover:bg-transparent">
              <TableHead className="w-12 pl-4">
                <Checkbox
                  checked={allSelected ? true : someSelected ? "indeterminate" : false}
                  onCheckedChange={(checked) => onSelectAll(Boolean(checked))}
                  aria-label="Select all products"
                />
              </TableHead>
              <TableHead className="font-heading font-semibold text-xs text-muted-foreground">
                Name
              </TableHead>
              <TableHead className="font-heading font-semibold text-xs text-muted-foreground">
                Price
              </TableHead>
              <TableHead className="font-heading font-semibold text-xs text-muted-foreground">
                Inventory
              </TableHead>
              <TableHead className="font-heading font-semibold text-xs text-muted-foreground text-center">
                Mark as soldout
              </TableHead>
              <TableHead className="font-heading font-semibold text-xs text-muted-foreground text-right pr-6">
                Visibility
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {products.map((product) => {
              const isSelected = selectedIds.includes(product.id);
              return (
                <TableRow
                  key={product.id}
                  data-state={isSelected && "selected"}
                  className="border-border/60 transition-colors hover:bg-muted/40 group"
                >
                  <TableCell className="pl-4 py-3.5">
                    <Checkbox
                      checked={isSelected}
                      onCheckedChange={(checked) =>
                        onSelectRow(product.id, Boolean(checked))
                      }
                      aria-label={`Select ${product.name}`}
                    />
                  </TableCell>

                  {/* Name + Thumbnail */}
                  <TableCell className="py-3.5">
                    <Link
                      href={`/admin/stores/${storeId}/products/${product.id}`}
                      className="flex items-center gap-3.5 min-w-0 group/link"
                    >
                      <div className="size-10 rounded-full bg-pink-500/15 text-pink-600 dark:text-pink-400 flex items-center justify-center shrink-0 shadow-2xs group-hover/link:scale-105 transition-transform overflow-hidden">
                        {product.images?.[0]?.url ? (
                          <img
                            src={product.images[0].url}
                            alt={product.name}
                            className="size-full object-cover"
                          />
                        ) : (
                          <ShoppingBag className="size-5 stroke-[2.2]" />
                        )}
                      </div>
                      <div className="min-w-0 flex-1">
                        <h4 className="font-heading font-semibold text-sm text-foreground truncate group-hover/link:text-primary transition-colors hover:underline">
                          {product.name}
                        </h4>
                        <p className="text-xs text-muted-foreground truncate mt-0.5">
                          {product.categories && product.categories.length > 0
                            ? product.categories.map((c) => c.name).join(", ")
                            : product.category?.name || product.slug}
                        </p>
                      </div>
                    </Link>
                  </TableCell>

                  {/* Price */}
                  <TableCell className="py-3.5 font-mono text-sm font-medium text-foreground">
                    ৳{Number(product.price).toFixed(2)}
                  </TableCell>

                  {/* Inventory */}
                  <TableCell className="py-3.5 text-xs text-muted-foreground">
                    {product.trackQuantity ? (
                      <span className="font-medium text-foreground">
                        {product.stock}
                      </span>
                    ) : (
                      <span className="opacity-60">-</span>
                    )}
                  </TableCell>

                  {/* Mark as soldout Toggle */}
                  <TableCell className="py-3.5 text-center">
                    <div className="inline-flex items-center justify-center">
                      <Switch
                        checked={product.isSoldOut}
                        onCheckedChange={() => handleToggleSoldOut(product)}
                        disabled={isPending}
                        aria-label={`Mark ${product.name} as sold out`}
                      />
                    </div>
                  </TableCell>

                  {/* Visibility Badge */}
                  <TableCell className="py-3.5 text-right pr-6">
                    {product.isVisible ? (
                      <Badge variant="default">
                        Visible
                      </Badge>
                    ) : (
                      <Badge variant="secondary">
                        Hidden
                      </Badge>
                    )}
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </div>

      {/* ── Mobile-First Card List View (< md) ── */}
      <div className="block md:hidden divide-y divide-border/60">
        <div className="flex items-center justify-between px-4 py-3 bg-muted/30 text-xs font-semibold text-muted-foreground border-b border-border/60">
          <div className="flex items-center gap-3">
            <Checkbox
              checked={allSelected ? true : someSelected ? "indeterminate" : false}
              onCheckedChange={(checked) => onSelectAll(Boolean(checked))}
              aria-label="Select all products"
            />
            <span>Select All ({products.length})</span>
          </div>
          <span>Status</span>
        </div>

        {products.map((product) => {
          const isSelected = selectedIds.includes(product.id);
          return (
            <div
              key={product.id}
              className={`p-4 transition-colors space-y-3.5 ${
                isSelected ? "bg-primary/5" : "bg-card hover:bg-muted/20"
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3.5 min-w-0 flex-1">
                  <Checkbox
                    checked={isSelected}
                    onCheckedChange={(checked) =>
                      onSelectRow(product.id, Boolean(checked))
                    }
                    aria-label={`Select ${product.name}`}
                  />
                  <Link
                    href={`/admin/stores/${storeId}/products/${product.id}`}
                    className="flex items-center gap-3.5 min-w-0 flex-1 group/link"
                  >
                    <div className="size-11 rounded-full bg-pink-500/15 text-pink-600 dark:text-pink-400 flex items-center justify-center shrink-0 shadow-2xs overflow-hidden group-hover/link:scale-105 transition-transform">
                      {product.images?.[0]?.url ? (
                        <img
                          src={product.images[0].url}
                          alt={product.name}
                          className="size-full object-cover"
                        />
                      ) : (
                        <ShoppingBag className="size-5 stroke-[2.2]" />
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <h4 className="font-heading font-semibold text-sm text-foreground truncate group-hover/link:text-primary transition-colors hover:underline">
                        {product.name}
                      </h4>
                      <p className="text-xs text-muted-foreground truncate mt-0.5">
                        {product.categories && product.categories.length > 0
                          ? product.categories.map((c) => c.name).join(", ")
                          : product.category?.name || product.slug}
                      </p>
                    </div>
                  </Link>
                </div>

                {product.isVisible ? (
                  <Badge variant="default" className="shrink-0">
                    Visible
                  </Badge>
                ) : (
                  <Badge variant="secondary" className="shrink-0">
                    Hidden
                  </Badge>
                )}
              </div>

              {/* Bottom Row: Price, Inventory & Sold Out Switch */}
              <div className="flex items-center justify-between pt-2.5 border-t border-border/60 text-xs">
                <div className="flex items-center gap-5">
                  <div>
                    <span className="text-muted-foreground block text-[10px] uppercase font-semibold tracking-wider">
                      Price
                    </span>
                    <span className="font-mono font-semibold text-foreground text-sm">
                      ৳{Number(product.price).toFixed(2)}
                    </span>
                  </div>
                  <div>
                    <span className="text-muted-foreground block text-[10px] uppercase font-semibold tracking-wider">
                      Inventory
                    </span>
                    <span className="text-foreground font-medium">
                      {product.trackQuantity ? `${product.stock}` : "-"}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-2.5 bg-muted/40 px-3 py-1.5 rounded-lg border border-border/50">
                  <span className="text-xs font-medium text-muted-foreground">
                    Sold out
                  </span>
                  <Switch
                    checked={product.isSoldOut}
                    onCheckedChange={() => handleToggleSoldOut(product)}
                    disabled={isPending}
                    aria-label={`Mark ${product.name} as sold out`}
                  />
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
