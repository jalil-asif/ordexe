"use client";

import React, { useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import { CategoriesHeader } from "./CategoriesHeader";
import { CategoriesToolbar, CATEGORY_TAB, type CategoryTab } from "./CategoriesToolbar";
import { CategoriesTable } from "./CategoriesTable";
import { CategoriesFooter } from "./CategoriesFooter";
import { CategoryDeleteSheet } from "./CategoryDeleteSheet";
import { useCan } from "@/hooks/use-permissions";
import { useCategories } from "@/hooks/use-categories";
import type { ProductCategory } from "@ordexe/shared/types/product";
import { Permission } from "@/lib/permissions";

interface CategoriesViewProps {
  storePublicId: string;
}

export function CategoriesView({ storePublicId }: CategoriesViewProps) {
  const router = useRouter();
  const { categories, isLoading, isError } = useCategories(storePublicId);
  const canDelete = useCan(Permission.CATEGORIES_DELETE);
  const [searchQuery, setSearchQuery] = useState("");
  const [activeTab, setActiveTab] = useState<CategoryTab>(CATEGORY_TAB.ALL);
  const [pageSize, setPageSize] = useState(50);
  const [currentPage, setCurrentPage] = useState(1);
  const [sortAsc, setSortAsc] = useState(true);

  // Delete Sheet State
  const [deleteSheetOpen, setDeleteSheetOpen] = useState(false);
  const [categoryToDelete, setCategoryToDelete] =
    useState<ProductCategory | null>(null);

  // Compute counts for tabs
  const counts = useMemo(() => {
    let active = 0;
    let inactive = 0;
    categories.forEach((c) => {
      if (c.isActive) active++;
      else inactive++;
    });
    return { all: categories.length, active, inactive };
  }, [categories]);

  // Filter and sort categories
  const filteredCategories = useMemo(() => {
    const result = categories.filter((c) => {
      // Tab filter
      if (activeTab === CATEGORY_TAB.ACTIVE && !c.isActive) return false;
      if (activeTab === CATEGORY_TAB.INACTIVE && c.isActive) return false;

      // Search filter
      if (!searchQuery.trim()) return true;
      const q = searchQuery.toLowerCase();
      const matchName = c.name.toLowerCase().includes(q);
      const matchSlug = c.slug.toLowerCase().includes(q);
      const matchDesc = c.description?.toLowerCase().includes(q) ?? false;
      return matchName || matchSlug || matchDesc;
    });

    result.sort((a, b) => {
      const cmp = a.name.localeCompare(b.name);
      return sortAsc ? cmp : -cmp;
    });

    return result;
  }, [categories, searchQuery, activeTab, sortAsc]);

  // Paginate categories
  const paginatedCategories = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filteredCategories.slice(start, start + pageSize);
  }, [filteredCategories, currentPage, pageSize]);

  const handleAddCategory = () => {
    router.push(`/admin/stores/${storePublicId}/categories/new`);
  };

  const handleEditCategory = (cat: ProductCategory) => {
    router.push(`/admin/stores/${storePublicId}/categories/${cat.publicId}`);
  };

  const handleDeleteCategory = (cat: ProductCategory) => {
    setCategoryToDelete(cat);
    setDeleteSheetOpen(true);
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <CategoriesHeader
        storePublicId={storePublicId}
        onAddCategory={handleAddCategory}
      />

      {/* Main Table Card Container */}
      <div className="rounded-2xl border border-border bg-card shadow-sm overflow-hidden">
        <CategoriesToolbar
          searchQuery={searchQuery}
          onSearchChange={(val) => {
            setSearchQuery(val);
            setCurrentPage(1);
          }}
          onSortClick={() => setSortAsc(!sortAsc)}
          activeTab={activeTab}
          onTabChange={(tab) => {
            setActiveTab(tab);
            setCurrentPage(1);
          }}
          counts={counts}
        />

        {isError ? (
          <div className="p-8 text-center bg-destructive/5 text-destructive font-medium text-sm">
            Failed to load categories. Please refresh the page or try again
            later.
          </div>
        ) : (
          <CategoriesTable
            storePublicId={storePublicId}
            categories={paginatedCategories}
            isLoading={isLoading}
            onEdit={handleEditCategory}
            onDelete={canDelete ? handleDeleteCategory : undefined}
          />
        )}

        <CategoriesFooter
          totalCount={filteredCategories.length}
          pageSize={pageSize}
          onPageSizeChange={(size) => {
            setPageSize(size);
            setCurrentPage(1);
          }}
          currentPage={currentPage}
          onPageChange={setCurrentPage}
        />
      </div>

      {/* Delete Confirmation Sheet */}
      <CategoryDeleteSheet
        storePublicId={storePublicId}
        open={deleteSheetOpen}
        onOpenChange={setDeleteSheetOpen}
        category={categoryToDelete}
      />
    </div>
  );
}
