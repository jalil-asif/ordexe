"use client";

import { useState, useMemo, useEffect, useRef } from "react";
import { useRouter, usePathname, useSearchParams } from "next/navigation";
import { ProductsHeader } from "./ProductsHeader";
import { ProductsToolbar } from "./ProductsToolbar";
import { ProductsTable } from "./ProductsTable";
import { ProductsFooter } from "./ProductsFooter";
import { ProductDeleteSheet } from "./ProductDeleteSheet";
import { useProducts } from "@/hooks/use-products";
import {
  useProductFilterStore,
  parseProductFiltersFromURL,
  serializeProductFiltersToURL,
} from "@/store/use-product-filter-store";
import { toast } from "sonner";
import type { ProductsQuery, Product } from "@/types/product";

interface ProductsViewProps {
  storeId: string;
}

export function ProductsView({ storeId }: ProductsViewProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const searchParamsString = searchParams.toString();
  const searchParamsRef = useRef(searchParams);
  const isInitialMount = useRef(true);

  useEffect(() => {
    searchParamsRef.current = searchParams;
  }, [searchParams]);

  // Pull state & actions from Zustand store for query construction and URL syncing
  const {
    searchQuery,
    sortBy,
    sortOrder,
    selectedCategories,
    selectedVisibility,
    selectedTypes,
    selectedTags,
    pageSize,
    currentPage,
    setCurrentPage,
    setAllFilters,
  } = useProductFilterStore();

  const [debouncedSearch, setDebouncedSearch] = useState(searchQuery);

  // Delete Sheet State
  const [deleteSheetOpen, setDeleteSheetOpen] = useState(false);
  const [productToDelete, setProductToDelete] = useState<Product | null>(null);

  // Sync URL query parameters -> Zustand store (handles initial load & browser Back/Forward navigation)
  useEffect(() => {
    const parsed = parseProductFiltersFromURL(searchParams);
    const current = useProductFilterStore.getState();

    const isSame =
      current.searchQuery === parsed.searchQuery &&
      current.sortBy === parsed.sortBy &&
      current.sortOrder === parsed.sortOrder &&
      current.currentPage === parsed.currentPage &&
      current.pageSize === parsed.pageSize &&
      current.selectedCategories.join(",") ===
        (parsed.selectedCategories?.join(",") || "") &&
      current.selectedVisibility.join(",") ===
        (parsed.selectedVisibility?.join(",") || "") &&
      current.selectedTypes.join(",") ===
        (parsed.selectedTypes?.join(",") || "") &&
      current.selectedTags.join(",") === (parsed.selectedTags?.join(",") || "");

    if (!isSame) {
      queueMicrotask(() => {
        setAllFilters(parsed);
        setDebouncedSearch(parsed.searchQuery || "");
      });
    }
  }, [searchParamsString, searchParams, setAllFilters]);

  // Debounce search query changes
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchQuery);
      if (searchQuery !== debouncedSearch) {
        setCurrentPage(1);
      }
    }, 300);
    return () => clearTimeout(timer);
  }, [searchQuery, debouncedSearch, setCurrentPage]);

  // Sync store changes back to URL query parameters
  useEffect(() => {
    if (isInitialMount.current) {
      isInitialMount.current = false;
      return;
    }

    const queryString = serializeProductFiltersToURL({
      searchQuery: debouncedSearch,
      sortBy,
      sortOrder,
      selectedCategories,
      selectedVisibility,
      selectedTypes,
      selectedTags,
      currentPage,
      pageSize,
    });

    // Only update if the URL actually changed to avoid router loop / extra pushes
    if (searchParamsRef.current.toString() !== queryString) {
      const newUrl = `${pathname}${queryString ? `?${queryString}` : ""}`;
      router.replace(newUrl, { scroll: false });
    }
  }, [
    debouncedSearch,
    sortBy,
    sortOrder,
    selectedCategories,
    selectedVisibility,
    selectedTypes,
    selectedTags,
    currentPage,
    pageSize,
    pathname,
    router,
  ]);

  // Construct backend query params
  const queryParams: ProductsQuery = useMemo(
    () => ({
      search: debouncedSearch || undefined,
      categoryId:
        selectedCategories.length > 0
          ? selectedCategories.join(",")
          : undefined,
      visibility:
        selectedVisibility.length > 0
          ? selectedVisibility.join(",")
          : undefined,
      type: selectedTypes.length > 0 ? selectedTypes.join(",") : undefined,
      tags: selectedTags.length > 0 ? selectedTags.join(",") : undefined,
      sortBy,
      sortOrder,
      page: currentPage,
      limit: pageSize,
    }),
    [
      debouncedSearch,
      selectedCategories,
      selectedVisibility,
      selectedTypes,
      selectedTags,
      sortBy,
      sortOrder,
      currentPage,
      pageSize,
    ],
  );

  const { products, meta, isLoading, isError } = useProducts(
    storeId,
    queryParams,
  );

  const handleAddProduct = () => {
    router.push(`/admin/stores/${storeId}/products/new`);
  };

  const handleEditProduct = (prod: Product) => {
    router.push(`/admin/stores/${storeId}/products/${prod.id}`);
  };

  const handleDeleteProduct = (prod: Product) => {
    setProductToDelete(prod);
    setDeleteSheetOpen(true);
  };

  const handleImport = () => {
    toast.info("Import Products", {
      description: "CSV import modal will open here.",
    });
  };

  const handleExport = () => {
    toast.success("Export Started", {
      description: `Exporting ${meta.total} products to CSV.`,
    });
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <ProductsHeader onAddProduct={handleAddProduct} onImport={handleImport} />

      {/* Main Table Card Container */}
      <div className="rounded-2xl border border-border bg-card shadow-sm overflow-hidden">
        <ProductsToolbar storeId={storeId} onExportClick={handleExport} />

        {isError ? (
          <div className="p-8 text-center bg-destructive/5 text-destructive font-medium text-sm">
            Failed to load products. Please refresh the page or try again later.
          </div>
        ) : (
          <ProductsTable
            storeId={storeId}
            products={products}
            isLoading={isLoading}
            onEdit={handleEditProduct}
            onDelete={handleDeleteProduct}
          />
        )}

        <ProductsFooter totalCount={meta.total} />
      </div>

      {/* Delete Confirmation Sheet */}
      <ProductDeleteSheet
        storeId={storeId}
        product={productToDelete}
        open={deleteSheetOpen}
        onOpenChange={setDeleteSheetOpen}
      />
    </div>
  );
}
