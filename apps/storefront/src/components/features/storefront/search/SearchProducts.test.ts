import { createElement, type FC, type ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { beforeEach, describe, expect, it, vi } from "vitest";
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
// The component's query options are kept, so the test can run the search the way the browser does.
const seen = vi.hoisted(() => ({ options: undefined as unknown }));
vi.mock("@tanstack/react-query", async (importOriginal) => {
  const original = await importOriginal<typeof import("@tanstack/react-query")>();
  return {
    ...original,
    useQuery: (options: Parameters<typeof original.useQuery>[0]) => {
      seen.options = options;
      return original.useQuery(options);
    },
  };
});
const getPublicProducts = vi.hoisted(() => vi.fn());
vi.mock("@ordexe/shared/storefront-api/public", () => ({ getPublicProducts }));

const { SearchProducts } = await import("./SearchProducts");
const { StorefrontBaseProvider } = await import("../shared/StorefrontBaseProvider");

const base: StorefrontBase = { mode: "host", slug: "shapla", host: "shapla.ordexe.app", canonicalHost: null };
const Provider = StorefrontBaseProvider as FC<{ value: StorefrontBase; children?: ReactNode }>;
const store = { name: "Shapla", currency: "BDT" } as unknown as PublicLandingData["store"];

const item = (id: number): StorefrontProduct => ({ id, publicId: `p${id}`, name: `Product ${id}`, slug: `product-${id}`, price: 100 });
const page = (products: StorefrontProduct[], meta: object = {}) => ({
  data: products,
  meta: { itemsPerPage: 5, totalItems: products.length, currentPage: 1, totalPages: 1, ...meta },
});

const FIRST = ["search-products", "shapla", "jute"];
const render = (client = new QueryClient()) =>
  renderToStaticMarkup(
    createElement(
      QueryClientProvider,
      { client },
      createElement(Provider, { value: base }, createElement(SearchProducts, { storeSlug: "shapla", store, search: "jute" })),
    ),
  );

beforeEach(() => {
  getPublicProducts.mockReset();
});

describe("the products a search finds, in the browser", () => {
  it("shows placeholders while the search runs", () => {
    const html = render();

    expect(html).toContain('data-slot="skeleton"');
    expect(html).not.toContain("No products match");
  });

  it("looks for the words across every category", async () => {
    render();
    getPublicProducts.mockResolvedValue(page([item(1)]));

    await (seen.options as { queryFn: () => Promise<unknown> }).queryFn();

    expect(getPublicProducts).toHaveBeenCalledWith("shapla", { categoryId: "all", search: "jute" });
  });

  it("lists the matches with their count, each linking to its page", () => {
    const client = new QueryClient();
    client.setQueryData(FIRST, page([item(1), item(2)]));

    const html = render(client);

    expect(html).toContain("2 products");
    expect(html).not.toContain("Try again");
    expect(html).toContain("Product 1");
    expect(html).toContain('href="/products/product-2"');
    expect(html).not.toContain("Load more");
  });

  it("says '1 product' for one", () => {
    const client = new QueryClient();
    client.setQueryData(FIRST, page([item(1)]));

    expect(render(client)).toContain("1 product<");
  });

  it("offers Load more when there are more pages, and shows the ones loaded before", () => {
    const client = new QueryClient();
    client.setQueryData(FIRST, page([item(1)], { totalItems: 45, totalPages: 3 }));
    client.setQueryData(["more-products", "shapla", "all", "jute"], {
      pages: [page([item(21)], { currentPage: 2, totalPages: 3 })],
      pageParams: [2],
    });

    const html = render(client);

    expect(html).toContain("45 products");
    expect(html).toContain("Product 21");
    expect(html).toContain("Load more");
  });

  it("says so when nothing matches, with a way back", () => {
    const client = new QueryClient();
    client.setQueryData(FIRST, page([]));

    const html = render(client);

    expect(html).toContain("No products match");
    expect(html).toContain("jute");
    expect(html).toMatch(/<a[^>]*href="\/"[^>]*>Back to the store<\/a>/);
  });

  it("tells a failed search from an empty one", async () => {
    // As the app's own client: a failed query is not asked again when a component mounts on it.
    const client = new QueryClient({ defaultOptions: { queries: { retryOnMount: false } } });
    await client.prefetchQuery({ queryKey: FIRST, queryFn: () => Promise.reject(new Error("API down")), retry: false });

    const html = render(client);

    expect(html).toContain("Couldn&#x27;t search right now");
    expect(html).toContain("Try again");
    expect(html).not.toContain("No products match");
  });
});
