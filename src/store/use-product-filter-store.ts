import type { ReadonlyURLSearchParams } from "next/navigation";
import { create } from "zustand";

export interface ProductFilterState {
  searchQuery: string;
  sortBy: string;
  sortOrder: "ASC" | "DESC";
  selectedCategories: string[];
  selectedVisibility: string[];
  selectedTypes: string[];
  selectedTags: string[];
  pageSize: number;
  currentPage: number;
}

interface ProductFilterStore extends ProductFilterState {
  setSearchQuery: (searchQuery: string) => void;
  setSort: (sortBy: string, sortOrder: "ASC" | "DESC") => void;
  setSelectedCategories: (categories: string[]) => void;
  setSelectedVisibility: (visibility: string[]) => void;
  setSelectedTypes: (types: string[]) => void;
  setSelectedTags: (tags: string[]) => void;
  setPageSize: (pageSize: number) => void;
  setCurrentPage: (currentPage: number) => void;
  setAllFilters: (filters: Partial<ProductFilterState>) => void;
  resetFilters: () => void;
}

const initialState: ProductFilterState = {
  searchQuery: "",
  sortBy: "createdAt",
  sortOrder: "DESC",
  selectedCategories: [],
  selectedVisibility: [],
  selectedTypes: [],
  selectedTags: [],
  pageSize: 50,
  currentPage: 1,
};

export const useProductFilterStore = create<ProductFilterStore>((set) => ({
  ...initialState,
  setSearchQuery: (searchQuery) => set({ searchQuery }),
  setSort: (sortBy, sortOrder) => set({ sortBy, sortOrder, currentPage: 1 }),
  setSelectedCategories: (selectedCategories) =>
    set({ selectedCategories, currentPage: 1 }),
  setSelectedVisibility: (selectedVisibility) =>
    set({ selectedVisibility, currentPage: 1 }),
  setSelectedTypes: (selectedTypes) => set({ selectedTypes, currentPage: 1 }),
  setSelectedTags: (selectedTags) => set({ selectedTags, currentPage: 1 }),
  setPageSize: (pageSize) => set({ pageSize, currentPage: 1 }),
  setCurrentPage: (currentPage) => set({ currentPage }),
  setAllFilters: (filters) => set((state) => ({ ...state, ...filters })),
  resetFilters: () => set(initialState),
}));

const EMPTY_ARRAY: string[] = [];

export function parseProductFiltersFromURL(
  searchParams: ReadonlyURLSearchParams | URLSearchParams,
): Partial<ProductFilterState> {
  const categories = searchParams.get("categories")?.split(",").filter(Boolean);
  const visibility = searchParams.get("visibility")?.split(",").filter(Boolean);
  const types = searchParams.get("types")?.split(",").filter(Boolean);
  const tags = searchParams.get("tags")?.split(",").filter(Boolean);

  return {
    searchQuery: searchParams.get("search") || "",
    sortBy: searchParams.get("sortBy") || "createdAt",
    sortOrder: (searchParams.get("sortOrder") === "ASC" ? "ASC" : "DESC") as "ASC" | "DESC",
    selectedCategories: categories && categories.length > 0 ? categories : EMPTY_ARRAY,
    selectedVisibility: visibility && visibility.length > 0 ? visibility : EMPTY_ARRAY,
    selectedTypes: types && types.length > 0 ? types : EMPTY_ARRAY,
    selectedTags: tags && tags.length > 0 ? tags : EMPTY_ARRAY,
    currentPage: parseInt(searchParams.get("page") || "1", 10) || 1,
    pageSize: parseInt(searchParams.get("limit") || "50", 10) || 50,
  };
}

export function serializeProductFiltersToURL(state: {
  searchQuery?: string;
  sortBy?: string;
  sortOrder?: string;
  selectedCategories?: string[];
  selectedVisibility?: string[];
  selectedTypes?: string[];
  selectedTags?: string[];
  currentPage?: number;
  pageSize?: number;
}): string {
  const params = new URLSearchParams();
  if (state.searchQuery) params.set("search", state.searchQuery);
  if (state.sortBy && state.sortBy !== "createdAt") params.set("sortBy", state.sortBy);
  if (state.sortOrder && state.sortOrder !== "DESC") params.set("sortOrder", state.sortOrder);
  if (state.selectedCategories && state.selectedCategories.length > 0)
    params.set("categories", state.selectedCategories.join(","));
  if (state.selectedVisibility && state.selectedVisibility.length > 0)
    params.set("visibility", state.selectedVisibility.join(","));
  if (state.selectedTypes && state.selectedTypes.length > 0)
    params.set("types", state.selectedTypes.join(","));
  if (state.selectedTags && state.selectedTags.length > 0)
    params.set("tags", state.selectedTags.join(","));
  if (state.currentPage && state.currentPage > 1)
    params.set("page", String(state.currentPage));
  if (state.pageSize && state.pageSize !== 50)
    params.set("limit", String(state.pageSize));

  return params.toString();
}

