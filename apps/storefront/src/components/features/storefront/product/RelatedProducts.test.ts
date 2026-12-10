import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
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
const getPublicProducts = vi.hoisted(() => vi.fn());
vi.mock("@ordexe/shared/storefront-api/public", () => ({ getPublicProducts }));
// The sliding row is browser code; here it only shows it was used.
vi.mock("./RelatedCarousel", () => ({
  RelatedCarousel: ({ children }: { children: unknown }) => createElement("div", { "data-carousel": true }, children as never),
}));

const { RelatedProducts } = await import("./RelatedProducts");

const base: StorefrontBase = { mode: "host", slug: "shapla", host: "shapla.ordexe.app", canonicalHost: null };

const item = (id: number): StorefrontProduct => ({ id, publicId: `p${id}`, name: `Product ${id}`, slug: `product-${id}`, price: 100 });
const many = (n: number) => Array.from({ length: n }, (_, i) => item(i + 1));

const shown = async (current = item(1), response: unknown = { data: many(3) }) => {
  getPublicProducts.mockResolvedValue(response);
  const element = await RelatedProducts({
    storeSlug: "shapla",
    product: { ...current, categories: [{ id: 5, publicId: "c5", name: "Bags", slug: "bags" }] },
    base,
    brandColor: "#000000",
    currency: "BDT",
  });
  return element ? renderToStaticMarkup(element) : null;
};

beforeEach(() => {
  getPublicProducts.mockReset();
});

describe("the 'You may also like' section", () => {
  it("asks for the products of the product's first category", async () => {
    await shown();

    expect(getPublicProducts).toHaveBeenCalledWith("shapla", { categoryId: "c5" });
  });

  it("leaves the product being shown out of its own list, and counts the rest", async () => {
    const html = await shown(item(1), { data: many(3) });

    expect(html).not.toContain("Product 1<");
    expect(html).toContain("Product 2");
    expect(html).toContain("Product 3");
    expect(html).toContain("2 items");
    expect(html).toContain('href="/products/product-2"');
  });

  it("is left out when nothing else is in the category", async () => {
    expect(await shown(item(1), { data: [item(1)] })).toBeNull();
  });

  it("is left out, and does not fail the page, when the fetch fails", async () => {
    getPublicProducts.mockRejectedValue(new Error("API down"));
    const element = await RelatedProducts({
      storeSlug: "shapla",
      product: item(1),
      base,
      brandColor: "#000000",
      currency: "BDT",
    });

    expect(element).toBeNull();
  });

  it("is a plain grid up to four, and slides beyond", async () => {
    expect(await shown(item(99), { data: many(4) })).not.toContain("data-carousel");
    expect(await shown(item(99), { data: many(5) })).toContain("data-carousel");
  });
});
