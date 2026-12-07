import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { describe, expect, it, vi } from "vitest";
import { ProductsTable } from "@/components/features/products/ProductsTable";
import { createPermissions, PermissionsProvider } from "@/hooks/use-permissions";
import { Permission } from "@/lib/permissions";
import { LOW_STOCK_THRESHOLD } from "@ordexe/shared/types/product";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ replace: () => {}, push: () => {}, back: () => {} }),
}));

type Variant = { name: string; stock: number | null; isActive?: boolean };

/** A product with these variants (or none), with just what the table draws. */
const product = (variants: Variant[], stock: number | null = null) => ({
  id: 1, publicId: "p1", name: "Shirt", slug: "shirt", price: "500", stock, isSoldOut: false, isVisible: true, categories: [], images: [],
  variants: variants.map((v, i) => ({ id: i, publicId: `v${i}`, productId: 1, price: 500, sortOrder: i, isActive: true, ...v })),
});

/** The table, as a member who may read products sees it (desktop rows and mobile cards both). */
const tableOf = (item: ReturnType<typeof product>) =>
  renderToStaticMarkup(
    createElement(
      QueryClientProvider,
      { client: new QueryClient() },
      createElement(
        PermissionsProvider,
        { value: createPermissions([Permission.PRODUCTS_READ]) },
        createElement(ProductsTable, { storePublicId: "s", products: [item] as never, isLoading: false, onEdit: () => {}, onDelete: () => {} }),
      ),
    ),
  );

describe("the stock of a product in the products list", () => {
  it("names the variant that is running low, beside a total that would hide it", () => {
    const html = tableOf(product([{ name: "Red / M", stock: 2 }, { name: "Red / L", stock: 50 }]));

    expect(html).toContain(">52<");
    // Once in the table row, once on the mobile card.
    expect(html.match(/Red \/ M: 2 left/g)).toHaveLength(2);
  });

  it("says out of stock for none left, and how many other variants are low too", () => {
    const html = tableOf(product([{ name: "S", stock: 0 }, { name: "M", stock: 3 }, { name: "L", stock: 40 }]));

    expect(html).toContain("S: out of stock (+1 more)");
  });

  it("counts a variant at the line as low, and one above it as not", () => {
    expect(tableOf(product([{ name: "S", stock: LOW_STOCK_THRESHOLD }]))).toContain(`S: ${LOW_STOCK_THRESHOLD} left`);
    expect(tableOf(product([{ name: "S", stock: LOW_STOCK_THRESHOLD + 1 }]))).not.toMatch(/\d left|out of stock/);
  });

  it("leaves out variants that are switched off or track no stock, as the dashboard does", () => {
    const html = tableOf(product([{ name: "Old", stock: 1, isActive: false }, { name: "Loose", stock: null }, { name: "M", stock: 40 }]));

    expect(html).not.toMatch(/\d left|out of stock/);
  });

  it("shows a product without variants as its own number, with no note", () => {
    const html = tableOf(product([], 2));

    expect(html).toContain(">2<");
    expect(html).not.toMatch(/\d left|out of stock/);
  });
});
