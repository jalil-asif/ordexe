import { createElement, type ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { ProductsFilter } from "@/components/features/products/ProductsFilter";

// The sheet draws its content only once opened (and in a portal); here it is always open.
vi.mock("@ordexe/ui/components/sheet", async () => {
  const { createElement } = await import("react");
  const Open = ({ children }: { children?: ReactNode }) => createElement("div", null, children);
  return { Sheet: Open, SheetContent: Open, SheetHeader: Open, SheetTitle: Open };
});

// A server render reads a zustand store's initial state, whatever was set before, so the filter is given the selection a test picks.
const filter = vi.hoisted(() => ({ visibility: [] as string[] }));
vi.mock("@/store/use-product-filter-store", () => ({
  useProductFilterStore: () => ({
    selectedCategories: [],
    selectedTags: [],
    selectedVisibility: filter.visibility,
    setSelectedCategories: () => {},
    setSelectedVisibility: () => {},
    setSelectedTags: () => {},
    resetFilters: () => {},
  }),
}));

beforeEach(() => {
  filter.visibility = [];
});

/** The Visibility choices in order, and whether each is ticked. */
function visibilityChoices() {
  const html = renderToStaticMarkup(
    createElement(QueryClientProvider, { client: new QueryClient() }, createElement(ProductsFilter, { storePublicId: "s" })),
  );
  const names = ["Visible", "Hidden", "Sold Out", "Low Stock"];
  return [...html.matchAll(/<label[^>]*>([\s\S]*?)<\/label>/g)]
    .map(([, inner]) => ({ label: /<span>([^<]+)<\/span>/.exec(inner ?? "")?.[1] ?? "", ticked: (inner ?? "").includes('aria-checked="true"') }))
    .filter(({ label }) => names.includes(label));
}

describe("the products filter", () => {
  it("offers Low Stock with the other visibility choices, none ticked at first", () => {
    expect(visibilityChoices()).toEqual([
      { label: "Visible", ticked: false },
      { label: "Hidden", ticked: false },
      { label: "Sold Out", ticked: false },
      { label: "Low Stock", ticked: false },
    ]);
  });

  it("ticks Low Stock when the list is filtered by the API's value for it, as a link from the dashboard does", () => {
    filter.visibility = ["low-stock"];

    expect(visibilityChoices().filter((choice) => choice.ticked)).toEqual([{ label: "Low Stock", ticked: true }]);
  });
});
