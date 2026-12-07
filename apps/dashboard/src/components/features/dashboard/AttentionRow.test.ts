import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { AttentionRow } from "@/components/features/dashboard/AttentionRow";
import { parseProductFiltersFromURL } from "@/store/use-product-filter-store";

const STORE = "store-public-id";

/** The dashboard's figures, with just what the row reads. */
const figures = (lowStock: { count: number; items: { stock: number }[] }) =>
  ({
    openOrders: { pending: 0 },
    lowStock,
    planOrders: { used: 0, limit: null, resetsAt: null, locked: 0 },
  }) as never;

const rowFor = (lowStock: { count: number; items: { stock: number }[] }) =>
  renderToStaticMarkup(createElement(AttentionRow, { storePublicId: STORE, data: figures(lowStock) }));

describe("the running low row on the dashboard", () => {
  it("opens the products running low, the lowest first", () => {
    const html = rowFor({ count: 12, items: [{ stock: 2 }] });
    const href = /<a[^>]*href="([^"]+)"/.exec(html)?.[1]?.replaceAll("&amp;", "&") ?? "";
    const link = new URL(href, "http://localhost");

    expect(html).toContain("12 items are running low");
    expect(link.pathname).toBe(`/admin/stores/${STORE}/products`);
    // What the products page makes of that link: its filter and its sort.
    expect(parseProductFiltersFromURL(link.searchParams)).toMatchObject({
      selectedVisibility: ["low-stock"],
      sortBy: "stock",
      sortOrder: "ASC",
    });
  });

  it("is not there when nothing is running low", () => {
    expect(rowFor({ count: 0, items: [] })).toBe("");
  });
});
