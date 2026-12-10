import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { formatMoney } from "@ordexe/shared/lib/format";
import { STOREFRONT_SECTION_LAYOUT, type StorefrontProduct } from "@ordexe/shared/types/storefront";
import type { CartItem } from "@/store/use-cart-store";

// The bag lives in the browser; the test stands one in. The card is a plain
// component now, so it is rendered here exactly as a server page renders it.
vi.hoisted(() => vi.stubGlobal("localStorage", undefined));
const bag = vi.hoisted(() => ({ items: [] as CartItem[] }));
vi.mock("@/store/use-cart-store", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  useStoreCartItems: () => bag.items,
  useCartStore: (select: (state: unknown) => unknown) => select({ addItem: () => {} }),
}));
vi.mock("@ordexe/ui/components/media-image", () => ({
  MediaImage: ({ alt }: { alt: string }) => createElement("img", { alt }),
}));

const { ProductCard, productPath } = await import("./ProductCard");

const product = (rest: Partial<StorefrontProduct> = {}): StorefrontProduct => ({
  id: 1,
  publicId: "p1",
  name: "Jute bag",
  slug: "jute-bag",
  price: 450,
  ...rest,
});

const render = (props: Partial<Parameters<typeof ProductCard>[0]> = {}) =>
  renderToStaticMarkup(
    createElement(ProductCard, {
      storeSlug: "shapla",
      product: product(),
      href: "/products/jute-bag",
      ...props,
    }),
  );

describe("the product card", () => {
  it("shows the name and price, and links to the product", () => {
    const html = render();

    expect(html).toContain("Jute bag");
    expect(html).toContain(formatMoney(450, "BDT"));
    expect(html).toContain('href="/products/jute-bag"');
    expect(html).toContain(">Add<");
  });

  it("says sold out instead of offering the add button", () => {
    const html = render({ product: product({ isSoldOut: true }) });

    expect(html).toContain("Sold out");
    expect(html).not.toContain(">Add<");
  });

  it("has no add button, and no sold out label, when the store is closed for orders", () => {
    expect(render({ disableCheckout: true })).not.toContain(">Add<");

    const soldOut = render({ product: product({ isSoldOut: true }), disableCheckout: true });
    expect(soldOut).not.toContain(">Add<");
    expect(soldOut).not.toContain("Sold out");
  });

  it("tells how many of it are already in the bag", () => {
    bag.items = [{ productId: "p1", name: "Jute bag", price: 450, quantity: 2, storeSlug: "shapla" }];

    expect(render()).toContain("2 in bag");
    bag.items = [];
    expect(render()).not.toContain("in bag");
  });

  it("shows the description as plain text in the list layout", () => {
    const html = render({
      layout: STOREFRONT_SECTION_LAYOUT.LIST,
      product: product({ description: "<p>Hand <strong>woven</strong></p>" }),
    });

    expect(html).toContain("Hand woven");
    expect(html).not.toContain("<strong>");
  });
});

describe("a product's path", () => {
  it("uses the slug, else the public id", () => {
    expect(productPath(product())).toBe("/products/jute-bag");
    expect(productPath(product({ slug: undefined }))).toBe("/products/p1");
  });
});
