"use client";

import { useState, useMemo, useEffect, useRef } from "react";
import { useRouter, usePathname, useSearchParams } from "next/navigation";
import { ProductsHeader } from "./ProductsHeader";
import { ProductsToolbar } from "./ProductsToolbar";
import { ProductsTable } from "./ProductsTable";
import { ProductsFooter } from "./ProductsFooter";
import { ProductDeleteSheet } from "./ProductDeleteSheet";
import { CsvImportDialog } from "../csv/CsvImportDialog";
import { useProducts } from "@/hooks/use-products";
import { useStoreAccess } from "@/hooks/use-store-access";
import { usePlanLimitHandler } from "@/hooks/use-plan-limit-handler";
import {
  useExportProducts,
  useImportProducts,
  useDownloadProductTemplate,
} from "@/hooks/use-csv";
import {
  useProductFilterStore,
  parseProductFiltersFromURL,
  serializeProductFiltersToURL,
} from "@/store/use-product-filter-store";
import type { ProductsQuery, Product } from "@ordexe/shared/types/product";

interface ProductsViewProps {
  storePublicId: string;
}

export function ProductsView({ storePublicId }: ProductsViewProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const searchParamsString = searchParams.toString();
  const searchParamsRef = useRef(searchParams);

  const [isInitialized, setIsInitialized] = useState(false);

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

  // CSV Import State
  const [importDialogOpen, setImportDialogOpen] = useState(false);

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

    queueMicrotask(() => {
      if (!isSame) {
        setAllFilters(parsed);
        setDebouncedSearch(parsed.searchQuery || "");
      }
      setIsInitialized(true);
    });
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
    if (!isInitialized) {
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
    isInitialized,
  ]);

  // Construct backend query params
  const queryParams: ProductsQuery = useMemo(
    () => ({
      search: debouncedSearch || undefined,
      categoryId: selectedCategories.length
        ? selectedCategories.join(",")
        : undefined,
      visibility: selectedVisibility.length
        ? selectedVisibility.join(",")
        : undefined,
      type: selectedTypes.length ? selectedTypes.join(",") : undefined,
      tags: selectedTags.length ? selectedTags.join(",") : undefined,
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
    storePublicId,
    queryParams,
  );

  const { mutate: exportProducts } = useExportProducts(storePublicId);
  const { mutateAsync: importProductsAsync, isPending: isImporting } =
    useImportProducts(storePublicId);
  const { mutate: downloadTemplate } = useDownloadProductTemplate(storePublicId);
  const handlePlanLimit = usePlanLimitHandler(storePublicId);
  const { canDelete } = useStoreAccess(storePublicId);

  // The dialog shows the error inline; a plan limit also offers an upgrade.
  const handleImportFile = async (file: File) => {
    try {
      return await importProductsAsync(file);
    } catch (error) {
      handlePlanLimit(error);
      throw error;
    }
  };

  const handleAddProduct = () => {
    router.push(`/admin/stores/${storePublicId}/products/new`);
  };

  const handleEditProduct = (prod: Product) => {
    router.push(`/admin/stores/${storePublicId}/products/${prod.publicId}`);
  };

  const handleDeleteProduct = (prod: Product) => {
    setProductToDelete(prod);
    setDeleteSheetOpen(true);
  };

  const handleImport = () => {
    setImportDialogOpen(true);
  };

  const handleExport = () => {
    exportProducts(queryParams);
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <ProductsHeader storePublicId={storePublicId} onAddProduct={handleAddProduct} onImport={handleImport} />

      {/* Main Table Card Container */}
      <div className="rounded-2xl border border-border bg-card shadow-sm overflow-hidden">
        <ProductsToolbar storePublicId={storePublicId} onExportClick={handleExport} />

        {isError ? (
          <div className="p-8 text-center bg-destructive/5 text-destructive font-medium text-sm">
            Failed to load products. Please refresh the page or try again later.
          </div>
        ) : (
          <ProductsTable
            storePublicId={storePublicId}
            products={products}
            isLoading={isLoading}
            onEdit={handleEditProduct}
            onDelete={canDelete ? handleDeleteProduct : undefined}
          />
        )}

        <ProductsFooter totalCount={meta.total} />
      </div>

      {/* Delete Confirmation Sheet */}
      <ProductDeleteSheet
        storePublicId={storePublicId}
        product={productToDelete}
        open={deleteSheetOpen}
        onOpenChange={setDeleteSheetOpen}
      />

      {/* CSV Import Dialog */}
      <CsvImportDialog
        open={importDialogOpen}
        onOpenChange={setImportDialogOpen}
        title="Import Products"
        description="Upload a CSV file to import products and variants."
        templateFileName="products-template.csv"
        onDownloadTemplate={() => downloadTemplate()}
        onImport={handleImportFile}
        isPending={isImporting}
      />
    </div>
  );
}
