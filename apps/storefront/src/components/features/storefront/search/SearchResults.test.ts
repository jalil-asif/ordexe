import { createElement, type FC, type ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { StorefrontBase } from "@ordexe/shared/lib/storefront-path";

vi.hoisted(() => vi.stubGlobal("localStorage", undefined));
vi.mock("@/store/use-cart-store", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  useStoreCartItems: () => [],
  useCartStore: (select: (state: unknown) => unknown) => select({ addItem: () => {} }),
}));
vi.mock("@ordexe/ui/components/media-image", () => ({
  MediaImage: ({ alt }: { alt: string }) => createElement("img", { alt }),
}));
const api = vi.hoisted(() => ({ getPublicProducts: vi.fn(), getCachedPublicLandingData: vi.fn() }));
vi.mock("@ordexe/shared/storefront-api/public", () => api);
vi.mock("@/lib/storefront-fetch", () => ({ orNotFound: (promise: Promise<unknown>) => promise }));

const { SearchResults } = await import("./SearchResults");
const { StorefrontBaseProvider } = await import("../shared/StorefrontBaseProvider");

const base: StorefrontBase = { mode: "host", slug: "shapla", host: "shapla.ordexe.app", canonicalHost: null };
const Provider = StorefrontBaseProvider as FC<{ value: StorefrontBase; children?: ReactNode }>;

const search = async (query: string) => {
  const element = await SearchResults({ storeSlug: "shapla", query });
  return renderToStaticMarkup(
    createElement(QueryClientProvider, { client: new QueryClient() }, createElement(Provider, { value: base }, element)),
  );
};

beforeEach(() => {
  api.getPublicProducts.mockReset();
  api.getCachedPublicLandingData.mockResolvedValue({ store: { name: "Shapla", currency: "BDT" } });
});

describe("the search page, as the server renders it", () => {
  it("has the words in its heading, and never runs the search on the server", async () => {
    const html = await search("  jute ");

    expect(html).toContain("<h1");
    expect(html).toContain("Results for");
    // The API does not limit the web app's own server: the browser fetches the products.
    expect(api.getPublicProducts).not.toHaveBeenCalled();
  });

  it("does not search an empty box, and says how to", async () => {
    const html = await search("   ");

    expect(html).toContain("Use the search button");
    expect(html).not.toContain("Results for");
    expect(api.getPublicProducts).not.toHaveBeenCalled();
  });
});
