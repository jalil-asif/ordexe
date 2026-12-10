import { createElement, type FC, type ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { describe, expect, it, vi } from "vitest";
import type { StorefrontBase } from "@ordexe/shared/lib/storefront-path";
import type { PublicLandingData, StorefrontProduct } from "@ordexe/shared/types/storefront";

vi.hoisted(() => vi.stubGlobal("localStorage", undefined));
vi.mock("@/store/use-cart-store", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  useStoreCartItems: () => [],
  useCartStore: (select: (state: unknown) => unknown) => select({ addItem: () => {} }),
}));
vi.mock("@ordexe/ui/components/media-image", () => ({
  MediaImage: ({ alt }: { alt: string }) => createElement("img", { alt }),
}));

const { CategoryProducts } = await import("./CategoryProducts");
const { StorefrontBaseProvider } = await import("../shared/StorefrontBaseProvider");

const base: StorefrontBase = { mode: "host", slug: "shapla", host: "shapla.ordexe.app", canonicalHost: null };
const Provider = StorefrontBaseProvider as FC<{ value: StorefrontBase; children?: ReactNode }>;

const landing = (store = {}) =>
  ({ store: { name: "Shapla", currency: "BDT", ...store }, menus: [], categories: [], sections: [] }) as unknown as PublicLandingData;

const item = (id: number): StorefrontProduct => ({ id, publicId: `p${id}`, name: `Product ${id}`, slug: `product-${id}`, price: 100 });

const page = (products: StorefrontProduct[], meta: object = {}) => ({
  data: products,
  meta: { itemsPerPage: 20, totalItems: products.length, currentPage: 1, totalPages: 1, ...meta },
});

const render = (products = page([item(1), item(2)]), props: object = {}, client = new QueryClient()) =>
  renderToStaticMarkup(
    createElement(
      QueryClientProvider,
      { client },
      createElement(
        Provider,
        { value: base },
        createElement(CategoryProducts, {
          storeSlug: "shapla",
          categorySlug: "bags",
          category: { id: 5, publicId: "c5", name: "Bags", slug: "bags", description: "Carry things" },
          landing: landing(),
          products,
          base,
          ...props,
        } as never),
      ),
    ),
  );

describe("a category's page, as the server renders it", () => {
  it("has the name, description, count and every product of the first page in the HTML", () => {
    const html = render();

    expect(html).toContain("<h1");
    expect(html).toContain("Bags");
    expect(html).toContain("Carry things");
    expect(html).toContain("2 items");
    expect(html).toContain("Product 1");
    expect(html).toContain('href="/products/product-2"');
  });

  it("counts every product of the category, not only the page shown", () => {
    const html = render(page([item(1)], { totalItems: 45, totalPages: 3 }));

    expect(html).toContain("45 items");
  });

  it("offers Load more only when there are more pages", () => {
    expect(render()).not.toContain("Load more");
    expect(render(page([item(1)], { totalItems: 45, totalPages: 3 }))).toContain("Load more");
  });

  it("brings the next pages from this category, and keeps them when the shopper comes Back", () => {
    const client = new QueryClient();
    client.setQueryData(["more-products", "shapla", "bags", undefined], {
      pages: [page([item(21)], { currentPage: 2, totalPages: 3 })],
      pageParams: [2],
    });

    const html = render(page([item(1)], { totalItems: 45, totalPages: 3 }), {}, client);

    expect(html).toContain("Product 21");
  });

  it("says so when the category has no products", () => {
    const html = render(page([]));

    expect(html).toContain("No products found in Bags");
    expect(html).not.toContain("Load more");
  });

  it("is named after its link when it is every product", () => {
    const html = render(page([item(1)]), { categorySlug: "all", category: undefined });

    expect(html).toMatch(/<h1[^>]*>all<\/h1>/);
    expect(html).toContain("1 item<");
  });
});
