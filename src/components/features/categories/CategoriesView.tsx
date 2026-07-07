"use client";

import React, { useState, useMemo } from "react";
import { CategoriesHeader } from "./CategoriesHeader";
import { CategoriesToolbar, type CategoryTab } from "./CategoriesToolbar";
import { CategoriesTable } from "./CategoriesTable";
import { CategoriesFooter } from "./CategoriesFooter";
import { CategorySheet } from "./CategorySheet";
import { CategoryDeleteSheet } from "./CategoryDeleteSheet";
import { useCategories } from "@/hooks/use-categories";
import type { ProductCategory } from "@/types/product";

interface CategoriesViewProps {
  storeId: string;
}

export function CategoriesView({ storeId }: CategoriesViewProps) {
  const { categories, isLoading, isError } = useCategories(storeId);
  const [searchQuery, setSearchQuery] = useState("");
  const [activeTab, setActiveTab] = useState<CategoryTab>("all");
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [pageSize, setPageSize] = useState(50);
  const [currentPage, setCurrentPage] = useState(1);
  const [sortAsc, setSortAsc] = useState(true);

  // Modal / Sheet States
  const [sheetOpen, setSheetOpen] = useState(false);
  const [categoryToEdit, setCategoryToEdit] = useState<ProductCategory | null>(
    null
  );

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
      if (activeTab === "active" && !c.isActive) return false;
      if (activeTab === "inactive" && c.isActive) return false;

      // Search filter
      if (!searchQuery.trim()) return true;
      const q = searchQuery.toLowerCase();
      const matchName = c.name.toLowerCase().includes(q);
      const matchSlug = c.slug.toLowerCase().includes(q);
      const matchDesc = c.description?.toLowerCase().includes(q) ?? false;
      return matchName || matchSlug || matchDesc;
    });

    result.sort((a, b) => {
      // Primary sort by sortOrder, secondary by name
      if (a.sortOrder !== b.sortOrder) {
        return sortAsc
          ? a.sortOrder - b.sortOrder
          : b.sortOrder - a.sortOrder;
      }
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

  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      setSelectedIds(filteredCategories.map((c) => c.id));
    } else {
      setSelectedIds([]);
    }
  };

  const handleSelectRow = (id: string, checked: boolean) => {
    if (checked) {
      setSelectedIds((prev) => (prev.includes(id) ? prev : [...prev, id]));
    } else {
      setSelectedIds((prev) => prev.filter((item) => item !== id));
    }
  };

  const handleAddCategory = () => {
    setCategoryToEdit(null);
    setSheetOpen(true);
  };

  const handleEditCategory = (cat: ProductCategory) => {
    setCategoryToEdit(cat);
    setSheetOpen(true);
  };

  const handleDeleteCategory = (cat: ProductCategory) => {
    setCategoryToDelete(cat);
    setDeleteSheetOpen(true);
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <CategoriesHeader onAddCategory={handleAddCategory} />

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
            storeId={storeId}
            categories={paginatedCategories}
            isLoading={isLoading}
            selectedIds={selectedIds}
            onSelectAll={handleSelectAll}
            onSelectRow={handleSelectRow}
            onEdit={handleEditCategory}
            onDelete={handleDeleteCategory}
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

      {/* Create / Edit Category Sheet */}
      <CategorySheet
        storeId={storeId}
        open={sheetOpen}
        onOpenChange={setSheetOpen}
        categoryToEdit={categoryToEdit}
      />

      {/* Delete Confirmation Sheet */}
      <CategoryDeleteSheet
        storeId={storeId}
        open={deleteSheetOpen}
        onOpenChange={setDeleteSheetOpen}
        category={categoryToDelete}
      />
    </div>
  );
}

