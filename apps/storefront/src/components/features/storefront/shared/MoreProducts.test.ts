import { createElement, type FC, type ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { StorefrontBase } from "@ordexe/shared/lib/storefront-path";
import type { StorefrontProduct } from "@ordexe/shared/types/storefront";

vi.hoisted(() => vi.stubGlobal("localStorage", undefined));
vi.mock("@/store/use-cart-store", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  useStoreCartItems: () => [],
  useCartStore: (select: (state: unknown) => unknown) => select({ addItem: () => {} }),
}));
vi.mock("@ordexe/ui/components/media-image", () => ({
  MediaImage: ({ alt }: { alt: string }) => createElement("img", { alt }),
}));

// The component's query options are kept, so the test can ask for pages the way a click does.
const seen = vi.hoisted(() => ({ options: undefined as unknown }));
vi.mock("@tanstack/react-query", async (importOriginal) => {
  const original = await importOriginal<typeof import("@tanstack/react-query")>();
  return {
    ...original,
    useInfiniteQuery: (options: Parameters<typeof original.useInfiniteQuery>[0]) => {
      seen.options = options;
      return original.useInfiniteQuery(options);
    },
  };
});
const getPublicProducts = vi.hoisted(() => vi.fn());
vi.mock("@ordexe/shared/storefront-api/public", () => ({ getPublicProducts }));

const { MoreProducts } = await import("./MoreProducts");
const { StorefrontBaseProvider } = await import("./StorefrontBaseProvider");

const base: StorefrontBase = { mode: "host", slug: "shapla", host: "shapla.ordexe.app", canonicalHost: null };
const Provider = StorefrontBaseProvider as FC<{ value: StorefrontBase; children?: ReactNode }>;

const item = (id: number): StorefrontProduct => ({ id, publicId: `p${id}`, name: `Product ${id}`, slug: `product-${id}`, price: 100 });
const page = (currentPage: number, totalPages: number, products: StorefrontProduct[]) => ({
  data: products,
  meta: { itemsPerPage: 5, totalItems: 13, currentPage, totalPages },
});

/**
 * Renders the way the browser first does: the cache holds what was loaded before,
 * if anything, kept under the words `cachedFor` were searched with.
 */
const render = (hasMore: boolean, cached?: ReturnType<typeof page>[], cachedFor?: string, search = cachedFor) => {
  const client = new QueryClient();
  if (cached) {
    client.setQueryData(["more-products", "shapla", "all", cachedFor], {
      pages: cached,
      pageParams: cached.map((p) => p.meta.currentPage),
    });
  }
  return renderToStaticMarkup(
    createElement(
      QueryClientProvider,
      { client },
      createElement(
        Provider,
        { value: base },
        createElement(MoreProducts, { storeSlug: "shapla", categoryId: "all", search, hasMore, brandColor: "#000000", currency: "BDT" }),
      ),
    ),
  );
};

beforeEach(() => {
  getPublicProducts.mockReset();
});

describe("'Load more' under a product grid", () => {
  it("offers the button when the server says there are more pages, and shows no extra cards yet", () => {
    const html = render(true);

    expect(html).toContain("Load more");
    expect(html).not.toContain("<img");
  });

  it("offers nothing when the server says the first page was all", () => {
    expect(render(false)).toBe("");
  });

  it("shows the pages loaded before, when the shopper comes Back to the page", () => {
    const html = render(true, [page(2, 3, [item(6), item(7)])]);

    expect(html).toContain("Product 6");
    expect(html).toContain("Product 7");
    expect(html).toContain('href="/products/product-7"');
    // Page 2 of 3: one more to load.
    expect(html).toContain("Load more");
  });

  it("ignores pages the cache kept when the first page now says it was all", () => {
    // The store lost products since: the first page now holds everything.
    expect(render(false, [page(2, 3, [item(6)])])).toBe("");
  });

  it("drops the button once the last page was loaded, even though the server's first answer said more", () => {
    const html = render(true, [page(2, 3, [item(6)]), page(3, 3, [item(11)])]);

    expect(html).toContain("Product 11");
    expect(html).not.toContain("Load more");
  });

  it("keeps each search's pages apart", () => {
    const loaded = [page(2, 2, [item(6)])];

    expect(render(true, loaded, "jute")).toContain("Product 6");
    expect(render(true, loaded, "jute", "other")).not.toContain("Product 6");
  });

  it("asks for page 2 first, then 3, of the same words, and stops after the last page", async () => {
    render(true, undefined, "jute");
    getPublicProducts
      .mockResolvedValueOnce(page(2, 3, [item(6)]))
      .mockResolvedValueOnce(page(3, 3, [item(11)]));

    // Two clicks, then a third: the library finds nothing more to ask.
    const loaded = (await new QueryClient().fetchInfiniteQuery({ ...(seen.options as object), pages: 3 } as never)) as {
      pages: ReturnType<typeof page>[];
    };

    expect(getPublicProducts.mock.calls).toEqual([
      ["shapla", { categoryId: "all", search: "jute", page: 2 }],
      ["shapla", { categoryId: "all", search: "jute", page: 3 }],
    ]);
    expect(loaded.pages.map((p) => p.meta.currentPage)).toEqual([2, 3]);
  });
});
