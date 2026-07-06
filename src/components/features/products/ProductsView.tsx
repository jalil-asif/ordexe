"use client";

import React, { useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import { ProductsHeader } from "./ProductsHeader";
import { ProductsToolbar } from "./ProductsToolbar";
import { ProductsTable } from "./ProductsTable";
import { ProductsFooter } from "./ProductsFooter";
import { useProducts } from "@/hooks/use-products";
import { toast } from "sonner";

interface ProductsViewProps {
  storeId: string;
}

export function ProductsView({ storeId }: ProductsViewProps) {
  const router = useRouter();
  const { products, isLoading, isError } = useProducts(storeId);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [pageSize, setPageSize] = useState(50);
  const [currentPage, setCurrentPage] = useState(1);
  const [sortAsc, setSortAsc] = useState(true);

  // Filter and sort products
  const filteredProducts = useMemo(() => {
    const result = products.filter((p) => {
      if (!searchQuery.trim()) return true;
      const q = searchQuery.toLowerCase();
      const matchName = p.name.toLowerCase().includes(q);
      const matchSlug = p.slug.toLowerCase().includes(q);
      const matchSku = p.sku?.toLowerCase().includes(q);
      const matchCategory = p.category?.name.toLowerCase().includes(q);
      return matchName || matchSlug || matchSku || matchCategory;
    });

    result.sort((a, b) => {
      const cmp = a.name.localeCompare(b.name);
      return sortAsc ? cmp : -cmp;
    });

    return result;
  }, [products, searchQuery, sortAsc]);

  // Paginate products
  const paginatedProducts = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filteredProducts.slice(start, start + pageSize);
  }, [filteredProducts, currentPage, pageSize]);

  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      setSelectedIds(filteredProducts.map((p) => p.id));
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

  const handleAddProduct = () => {
    router.push(`/admin/stores/${storeId}/products/new`);
  };

  const handleImport = () => {
    toast.info("Import Products", {
      description: "CSV import modal will open here.",
    });
  };

  const handleBulkEdit = () => {
    if (selectedIds.length === 0) {
      toast.error("No products selected", {
        description: "Please select at least one product to bulk edit.",
      });
      return;
    }
    toast.info("Bulk Edit", {
      description: `Editing ${selectedIds.length} selected products.`,
    });
  };

  const handleExport = () => {
    toast.success("Export Started", {
      description: `Exporting ${filteredProducts.length} products to CSV.`,
    });
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <ProductsHeader
        onAddProduct={handleAddProduct}
        onImport={handleImport}
        onBulkEdit={handleBulkEdit}
      />

      {/* Main Table Card Container */}
      <div className="rounded-2xl border border-border bg-card shadow-sm overflow-hidden">
        <ProductsToolbar
          searchQuery={searchQuery}
          onSearchChange={(val) => {
            setSearchQuery(val);
            setCurrentPage(1);
          }}
          onSortClick={() => setSortAsc(!sortAsc)}
          onExportClick={handleExport}
          onFilterClick={() =>
            toast.info("Filters", { description: "Filter drawer coming soon." })
          }
        />

        {isError ? (
          <div className="p-8 text-center bg-destructive/5 text-destructive font-medium text-sm">
            Failed to load products. Please refresh the page or try again later.
          </div>
        ) : (
          <ProductsTable
            storeId={storeId}
            products={paginatedProducts}
            isLoading={isLoading}
            selectedIds={selectedIds}
            onSelectAll={handleSelectAll}
            onSelectRow={handleSelectRow}
          />
        )}

        <ProductsFooter
          totalCount={filteredProducts.length}
          pageSize={pageSize}
          onPageSizeChange={(size) => {
            setPageSize(size);
            setCurrentPage(1);
          }}
          currentPage={currentPage}
          onPageChange={setCurrentPage}
        />
      </div>
    </div>
  );
}
