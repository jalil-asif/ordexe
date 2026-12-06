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
} from "@ordexe/ui/components/table";
import { Switch } from "@ordexe/ui/components/switch";
import { Button } from "@ordexe/ui/components/button";
import { Skeleton } from "@ordexe/ui/components/skeleton";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@ordexe/ui/components/dropdown-menu";
import { toast } from "sonner";
import { useUpdateCategory } from "@/hooks/use-categories";
import { useCan } from "@/hooks/use-permissions";
import { Permission } from "@/lib/permissions";
import type { ProductCategory } from "@ordexe/shared/types/product";

interface CategoriesTableProps {
  storePublicId: string;
  categories: ProductCategory[];
  isLoading: boolean;
  onEdit: (category: ProductCategory) => void;
  /** Omit to hide the delete action (e.g. roles that cannot delete). */
  onDelete?: (category: ProductCategory) => void;
}

export function CategoriesTable({
  storePublicId,
  categories,
  isLoading,
  onEdit,
  onDelete,
}: CategoriesTableProps) {
  const canUpdate = useCan(Permission.CATEGORIES_UPDATE);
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
      storePublicId,
      categoryPublicId: category.publicId,
      payload: { isActive: !category.isActive },
    });
  };

  if (isLoading) {
    return (
      <div className="p-6 space-y-4">
        {[1, 2, 3, 4, 5].map((i) => (
          <div
            key={i}
            className="flex items-center justify-between gap-4 py-3 border-b border-border/60 last:border-0"
          >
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
              <TableHead className="font-heading font-semibold text-xs text-muted-foreground pl-6">
                Name
              </TableHead>
              <TableHead className="font-heading font-semibold text-xs text-muted-foreground">
                Slug / Link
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
              return (
                <TableRow
                  key={category.id}
                  className="border-border/60 transition-colors hover:bg-muted/40 group"
                >
                  {/* Name + Thumbnail */}
                  <TableCell className="pl-6 py-3.5">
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

                  {/* Active Toggle */}
                  <TableCell className="py-3.5 text-center">
                    <div className="inline-flex items-center justify-center">
                      <Switch
                        checked={category.isActive}
                        onCheckedChange={() => handleToggleActive(category)}
                        disabled={isPending || !canUpdate}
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
                        {onDelete && (
                          <DropdownMenuItem
                            onClick={() => onDelete(category)}
                            className="cursor-pointer gap-2 text-destructive focus:text-destructive"
                          >
                            <Trash2 className="size-4" />
                            <span>Delete category</span>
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
          <span>Categories ({categories.length})</span>
          <span>Status</span>
        </div>

        {categories.map((category) => {
          return (
            <div
              key={category.id}
              className="p-4 bg-card hover:bg-muted/20 transition-colors space-y-3.5"
            >
              <div className="flex items-start justify-between gap-3">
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
                      {onDelete && (
                        <DropdownMenuItem
                          onClick={() => onDelete(category)}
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

              {/* Bottom Row */}
              <div className="flex items-center justify-end pt-2.5 border-t border-border/60 text-xs">
                <div className="flex items-center gap-2.5 bg-muted/40 px-3 py-1.5 rounded-lg border border-border/50">
                  <span className="text-xs font-medium text-muted-foreground">
                    Active
                  </span>
                  <Switch
                    checked={category.isActive}
                    onCheckedChange={() => handleToggleActive(category)}
                    disabled={isPending || !canUpdate}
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
