/* eslint-disable @next/next/no-img-element */
"use client";

import {
  FolderTree,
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
} from "@/components/ui/table";
import { Checkbox } from "@/components/ui/checkbox";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { toast } from "sonner";
import { useUpdateCategory } from "@/hooks/use-categories";
import type { ProductCategory } from "@/types/product";

interface CategoriesTableProps {
  storeId: string;
  categories: ProductCategory[];
  isLoading: boolean;
  selectedIds: string[];
  onSelectAll: (checked: boolean) => void;
  onSelectRow: (id: string, checked: boolean) => void;
  onEdit: (category: ProductCategory) => void;
  onDelete: (category: ProductCategory) => void;
}

export function CategoriesTable({
  storeId,
  categories,
  isLoading,
  selectedIds,
  onSelectAll,
  onSelectRow,
  onEdit,
  onDelete,
}: CategoriesTableProps) {
  const { mutate: updateCategory, isPending } = useUpdateCategory({
    onSuccess: (updated) => {
      toast.success(
        updated.isActive ? "Category Activated" : "Category Deactivated",
        {
          description: `"${updated.name}" visibility updated.`,
        },
      );
    },
    onError: (error) => {
      toast.error("Update Failed", {
        description: error.message || "Could not update category status.",
      });
    },
  });

  const handleToggleActive = (category: ProductCategory) => {
    updateCategory({
      storeId,
      categoryId: category.id,
      payload: { isActive: !category.isActive },
    });
  };

  const allSelected =
    categories.length > 0 && selectedIds.length === categories.length;
  const someSelected =
    selectedIds.length > 0 && selectedIds.length < categories.length;

  if (isLoading) {
    return (
      <div className="p-6 space-y-4">
        {[1, 2, 3, 4, 5].map((i) => (
          <div
            key={i}
            className="flex items-center justify-between gap-4 py-3 border-b border-border/60 last:border-0"
          >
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

  if (categories.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center p-12 text-center">
        <div className="size-12 rounded-2xl bg-muted/60 flex items-center justify-center text-muted-foreground mb-3">
          <PackageOpen className="size-6" />
        </div>
        <h3 className="font-heading font-semibold text-base text-foreground">
          No categories found
        </h3>
        <p className="text-xs sm:text-sm text-muted-foreground max-w-sm mt-1">
          No categories match your current search query. Try adjusting your
          search term or add a new category.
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
                  checked={
                    allSelected ? true : someSelected ? "indeterminate" : false
                  }
                  onCheckedChange={(checked) => onSelectAll(Boolean(checked))}
                  aria-label="Select all categories"
                />
              </TableHead>
              <TableHead className="font-heading font-semibold text-xs text-muted-foreground">
                Name
              </TableHead>
              <TableHead className="font-heading font-semibold text-xs text-muted-foreground">
                Slug / Link
              </TableHead>
              <TableHead className="font-heading font-semibold text-xs text-muted-foreground">
                Sort Order
              </TableHead>
              <TableHead className="font-heading font-semibold text-xs text-muted-foreground text-center">
                Status
              </TableHead>
              <TableHead className="font-heading font-semibold text-xs text-muted-foreground text-right pr-6">
                Actions
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {categories.map((category) => {
              const isSelected = selectedIds.includes(category.id);
              return (
                <TableRow
                  key={category.id}
                  data-state={isSelected && "selected"}
                  className="border-border/60 transition-colors hover:bg-muted/40 group"
                >
                  <TableCell className="pl-4 py-3.5">
                    <Checkbox
                      checked={isSelected}
                      onCheckedChange={(checked) =>
                        onSelectRow(category.id, Boolean(checked))
                      }
                      aria-label={`Select ${category.name}`}
                    />
                  </TableCell>

                  {/* Name + Thumbnail */}
                  <TableCell className="py-3.5">
                    <div
                      onClick={() => onEdit(category)}
                      className="flex items-center gap-3.5 min-w-0 group/link cursor-pointer"
                    >
                      <div className="size-10 rounded-full bg-primary/10 text-primary flex items-center justify-center shrink-0 shadow-2xs group-hover/link:scale-105 transition-transform overflow-hidden">
                        {category.image ? (
                          <img
                            src={category.image}
                            alt={category.name}
                            className="size-full object-cover"
                          />
                        ) : (
                          <FolderTree className="size-5 stroke-[2.2]" />
                        )}
                      </div>
                      <div className="min-w-0 flex-1">
                        <h4 className="font-heading font-semibold text-sm text-foreground truncate group-hover/link:text-primary transition-colors hover:underline">
                          {category.name}
                        </h4>
                        {category.description && (
                          <p className="text-xs text-muted-foreground truncate mt-0.5">
                            {category.description}
                          </p>
                        )}
                      </div>
                    </div>
                  </TableCell>

                  {/* Slug */}
                  <TableCell className="py-3.5 font-mono text-xs text-muted-foreground">
                    /{category.slug}
                  </TableCell>

                  {/* Sort Order */}
                  <TableCell className="py-3.5 text-xs text-muted-foreground">
                    <Badge variant="outline" className="font-mono font-medium">
                      {category.sortOrder}
                    </Badge>
                  </TableCell>

                  {/* Active Toggle */}
                  <TableCell className="py-3.5 text-center">
                    <div className="inline-flex items-center justify-center">
                      <Switch
                        checked={category.isActive}
                        onCheckedChange={() => handleToggleActive(category)}
                        disabled={isPending}
                        aria-label={`Toggle active status for ${category.name}`}
                      />
                    </div>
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
                          onClick={() => onEdit(category)}
                          className="cursor-pointer gap-2"
                        >
                          <Edit className="size-4 text-muted-foreground" />
                          <span>Edit category</span>
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          onClick={() => onDelete(category)}
                          className="cursor-pointer gap-2 text-destructive focus:text-destructive"
                        >
                          <Trash2 className="size-4" />
                          <span>Delete category</span>
                        </DropdownMenuItem>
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
          <div className="flex items-center gap-3">
            <Checkbox
              checked={
                allSelected ? true : someSelected ? "indeterminate" : false
              }
              onCheckedChange={(checked) => onSelectAll(Boolean(checked))}
              aria-label="Select all categories"
            />
            <span>Select All ({categories.length})</span>
          </div>
          <span>Status</span>
        </div>

        {categories.map((category) => {
          const isSelected = selectedIds.includes(category.id);
          return (
            <div
              key={category.id}
              className={`p-4 transition-colors space-y-3.5 ${
                isSelected ? "bg-primary/5" : "bg-card hover:bg-muted/20"
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3.5 min-w-0 flex-1">
                  <Checkbox
                    checked={isSelected}
                    onCheckedChange={(checked) =>
                      onSelectRow(category.id, Boolean(checked))
                    }
                    aria-label={`Select ${category.name}`}
                  />
                  <div
                    onClick={() => onEdit(category)}
                    className="flex items-center gap-3.5 min-w-0 flex-1 group/link cursor-pointer"
                  >
                    <div className="size-11 rounded-full bg-primary/10 text-primary flex items-center justify-center shrink-0 shadow-2xs overflow-hidden group-hover/link:scale-105 transition-transform">
                      {category.image ? (
                        <img
                          src={category.image}
                          alt={category.name}
                          className="size-full object-cover"
                        />
                      ) : (
                        <FolderTree className="size-5 stroke-[2.2]" />
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <h4 className="font-heading font-semibold text-sm text-foreground truncate group-hover/link:text-primary transition-colors hover:underline">
                        {category.name}
                      </h4>
                      <p className="text-xs font-mono text-muted-foreground truncate mt-0.5">
                        /{category.slug}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-1 shrink-0">
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="size-8 text-muted-foreground hover:text-foreground cursor-pointer"
                      >
                        <MoreHorizontal className="size-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem
                        onClick={() => onEdit(category)}
                        className="cursor-pointer gap-2"
                      >
                        <Edit className="size-4" />
                        <span>Edit</span>
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        onClick={() => onDelete(category)}
                        className="cursor-pointer gap-2 text-destructive focus:text-destructive"
                      >
                        <Trash2 className="size-4" />
                        <span>Delete</span>
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              </div>

              {/* Bottom Row */}
              <div className="flex items-center justify-between pt-2.5 border-t border-border/60 text-xs">
                <div className="flex items-center gap-5">
                  <div>
                    <span className="text-muted-foreground block text-[10px] uppercase font-semibold tracking-wider">
                      Sort Order
                    </span>
                    <span className="font-mono font-semibold text-foreground text-sm">
                      {category.sortOrder}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-2.5 bg-muted/40 px-3 py-1.5 rounded-lg border border-border/50">
                  <span className="text-xs font-medium text-muted-foreground">
                    Active
                  </span>
                  <Switch
                    checked={category.isActive}
                    onCheckedChange={() => handleToggleActive(category)}
                    disabled={isPending}
                    aria-label={`Toggle active status for ${category.name}`}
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
