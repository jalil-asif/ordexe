/* eslint-disable @next/next/no-img-element */
"use client";

import React from "react";
import Link from "next/link";
import {
  ShoppingBag,
  PackageOpen,
  MoreHorizontal,
  Edit,
  Trash2,
} from "lucide-react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@ordexe/ui/components/table";
import { Switch } from "@ordexe/ui/components/switch";
import { Badge } from "@ordexe/ui/components/badge";
import { Button } from "@ordexe/ui/components/button";
import { Skeleton } from "@ordexe/ui/components/skeleton";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@ordexe/ui/components/dropdown-menu";
import { toast } from "sonner";
import { useUpdateProduct } from "@/hooks/use-products";
import { LOW_STOCK_THRESHOLD, type Product } from "@ordexe/shared/types/product";
import { useStore } from "@/hooks/use-stores";
import { useCan } from "@/hooks/use-permissions";
import { Permission } from "@/lib/permissions";
import { getCurrencySymbol } from "@ordexe/shared/lib/format";

/** Units in stock: the product's, or its tracked variants' together; null when none is tracked. */
function stockCount(product: Product): number | null {
  if (!product.variants?.length) return product.stock;
  const tracked = product.variants.filter((v) => v.stock !== null);
  return tracked.length ? tracked.reduce((sum, v) => sum + (v.stock ?? 0), 0) : null;
}

/** Which variant is running low, so a total like 102 doesn't hide it: the one with the least left, and how many others are low too. */
function LowVariant({ product }: { product: Product }) {
  const [first, ...others] = (product.variants ?? [])
    .filter((v) => v.isActive && v.stock !== null && v.stock <= LOW_STOCK_THRESHOLD)
    .sort((a, b) => (a.stock ?? 0) - (b.stock ?? 0));
  if (!first) return null;
  return (
    <span className="block text-amber-600 dark:text-amber-400">
      {first.name}: {(first.stock ?? 0) <= 0 ? "out of stock" : `${first.stock} left`}
      {others.length > 0 && ` (+${others.length} more)`}
    </span>
  );
}

interface ProductsTableProps {
  storePublicId: string;
  products: Product[];
  isLoading: boolean;
  onEdit: (product: Product) => void;
  /** Omit to hide the delete action (e.g. roles that cannot delete). */
  onDelete?: (product: Product) => void;
}

export function ProductsTable({
  storePublicId,
  products,
  isLoading,
  onEdit,
  onDelete,
}: ProductsTableProps) {
  const { store } = useStore(storePublicId);
  const canUpdate = useCan(Permission.PRODUCTS_UPDATE);
  const currencySymbol = getCurrencySymbol(store?.meta?.currency);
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
      storePublicId,
      productPublicId: product.publicId,
      payload: { isSoldOut: !product.isSoldOut },
    });
  };

  if (isLoading) {
    return (
      <div className="p-6 space-y-4">
        {[1, 2, 3, 4, 5].map((i) => (
          <div key={i} className="flex items-center justify-between gap-4 py-3 border-b border-border/60 last:border-0">
            <div className="flex items-center gap-3 pl-2">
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
              <TableHead className="font-heading font-semibold text-xs text-muted-foreground pl-6">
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
              <TableHead className="font-heading font-semibold text-xs text-muted-foreground text-center">
                Visibility
              </TableHead>
              <TableHead className="font-heading font-semibold text-xs text-muted-foreground text-right pr-6">
                Actions
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {products.map((product) => {
              return (
                <TableRow
                  key={product.id}
                  className="border-border/60 transition-colors hover:bg-muted/40 group"
                >
                  {/* Name + Thumbnail */}
                  <TableCell className="pl-6 py-3.5">
                    <Link
                      href={`/admin/stores/${storePublicId}/products/${product.publicId}`}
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
                          {product.categories && product.categories.length
                            ? product.categories.map((c) => c.name).join(", ")
                            : product.slug}
                        </p>
                      </div>
                    </Link>
                  </TableCell>

                  {/* Price */}
                  <TableCell className="py-3.5 font-mono text-sm font-medium text-foreground">
                    {currencySymbol}{Number(product.price).toFixed(2)}
                  </TableCell>

                  {/* Inventory */}
                  <TableCell className="py-3.5 text-xs text-muted-foreground">
                    {stockCount(product) !== null ? (
                      <span className="font-medium text-foreground">
                        {stockCount(product)}
                      </span>
                    ) : (
                      <span className="opacity-60">-</span>
                    )}
                    <LowVariant product={product} />
                  </TableCell>

                  {/* Mark as soldout Toggle */}
                  <TableCell className="py-3.5 text-center">
                    <div className="inline-flex items-center justify-center">
                      <Switch
                        checked={product.isSoldOut}
                        onCheckedChange={() => handleToggleSoldOut(product)}
                        disabled={isPending || !canUpdate}
                        aria-label={`Mark ${product.name} as sold out`}
                      />
                    </div>
                  </TableCell>

                  {/* Visibility Badge */}
                  <TableCell className="py-3.5 text-center">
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

                  {/* Actions */}
                  <TableCell className="py-3.5 text-right pr-6">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="size-8 text-muted-foreground hover:text-foreground cursor-pointer"
                        >
                          <MoreHorizontal className="size-4" />
                          <span className="sr-only">Open menu</span>
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem
                          onClick={() => onEdit(product)}
                          className="cursor-pointer gap-2"
                        >
                          <Edit className="size-4 text-muted-foreground" />
                          <span>Edit product</span>
                        </DropdownMenuItem>
                        {onDelete && (
                          <DropdownMenuItem
                            onClick={() => onDelete(product)}
                            className="cursor-pointer gap-2 text-destructive focus:text-destructive"
                          >
                            <Trash2 className="size-4" />
                            <span>Delete product</span>
                          </DropdownMenuItem>
                        )}
                      </DropdownMenuContent>
                    </DropdownMenu>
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
          <span>Products ({products.length})</span>
          <span>Status</span>
        </div>

        {products.map((product) => {
          return (
            <div
              key={product.id}
              className="p-4 bg-card hover:bg-muted/20 transition-colors space-y-3.5"
            >
              <div className="flex items-start justify-between gap-3">
                <Link
                  href={`/admin/stores/${storePublicId}/products/${product.publicId}`}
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
                      {product.categories && product.categories.length
                        ? product.categories.map((c) => c.name).join(", ")
                        : product.slug}
                    </p>
                  </div>
                </Link>

                <div className="flex items-center gap-2 shrink-0">
                  {product.isVisible ? (
                    <Badge variant="default" className="shrink-0 text-[10px] px-2 py-0.5">
                      Visible
                    </Badge>
                  ) : (
                    <Badge variant="secondary" className="shrink-0 text-[10px] px-2 py-0.5">
                      Hidden
                    </Badge>
                  )}
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="size-8 text-muted-foreground hover:text-foreground cursor-pointer -mr-1"
                      >
                        <MoreHorizontal className="size-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem
                        onClick={() => onEdit(product)}
                        className="cursor-pointer gap-2"
                      >
                        <Edit className="size-4" />
                        <span>Edit</span>
                      </DropdownMenuItem>
                      {onDelete && (
                        <DropdownMenuItem
                          onClick={() => onDelete(product)}
                          className="cursor-pointer gap-2 text-destructive focus:text-destructive"
                        >
                          <Trash2 className="size-4" />
                          <span>Delete</span>
                        </DropdownMenuItem>
                      )}
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              </div>

              {/* Bottom Row: Price, Inventory & Sold Out Switch */}
              <div className="flex items-center justify-between pt-2.5 border-t border-border/60 text-xs">
                <div className="flex items-center gap-5">
                  <div>
                    <span className="text-muted-foreground block text-[10px] uppercase font-semibold tracking-wider">
                      Price
                    </span>
                    <span className="font-mono font-semibold text-foreground text-sm">
                      {currencySymbol}{Number(product.price).toFixed(2)}
                    </span>
                  </div>
                  <div>
                    <span className="text-muted-foreground block text-[10px] uppercase font-semibold tracking-wider">
                      Inventory
                    </span>
                    <span className="text-foreground font-medium">
                      {stockCount(product) ?? "-"}
                    </span>
                    <LowVariant product={product} />
                  </div>
                </div>

                <div className="flex items-center gap-2.5 bg-muted/40 px-3 py-1.5 rounded-lg border border-border/50">
                  <span className="text-xs font-medium text-muted-foreground">
                    Sold out
                  </span>
                  <Switch
                    checked={product.isSoldOut}
                    onCheckedChange={() => handleToggleSoldOut(product)}
                    disabled={isPending || !canUpdate}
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
