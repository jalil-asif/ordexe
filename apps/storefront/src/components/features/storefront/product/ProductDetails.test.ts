import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { formatMoney } from "@ordexe/shared/lib/format";
import type { StorefrontBase } from "@ordexe/shared/lib/storefront-path";
import type { PublicLandingData, StorefrontProduct } from "@ordexe/shared/types/storefront";

// The bag lives in the browser; the test stands one in. The page is rendered
// here as the server renders it: what shows up is what a visitor's first
// HTML, and a search engine, would get.
vi.hoisted(() => vi.stubGlobal("localStorage", undefined));
vi.mock("@/store/use-cart-store", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  useStoreCartItems: () => [],
  useCartStore: (select: (state: unknown) => unknown) => select({ addItem: () => {} }),
}));
vi.mock("@ordexe/ui/components/media-image", () => ({
  MediaImage: ({ alt, src }: { alt: string; src: string }) => createElement("img", { alt, src }),
}));
// An async server component: it has its own test.
vi.mock("./RelatedProducts", () => ({ RelatedProducts: () => createElement("section", null, "related here") }));

const { ProductDetails } = await import("./ProductDetails");

const base: StorefrontBase = { mode: "host", slug: "shapla", host: "shapla.ordexe.app", canonicalHost: null };

const landing = (store = {}) =>
  ({ store: { name: "Shapla", currency: "BDT", ...store }, menus: [], categories: [], sections: [] }) as unknown as PublicLandingData;

const product = (rest: Partial<StorefrontProduct> = {}): StorefrontProduct => ({
  id: 1,
  publicId: "p1",
  name: "Jute bag",
  slug: "jute-bag",
  price: 450,
  ...rest,
});

const render = (p: StorefrontProduct, store = {}) =>
  renderToStaticMarkup(createElement(ProductDetails, { storeSlug: "shapla", product: p, landing: landing(store), base }));

describe("a product's page, as the server renders it", () => {
  it("has the name, price, description and the add button in the HTML", () => {
    const html = render(product({ description: "<p>Handmade in Dhaka</p>" }));

    expect(html).toContain("<h1");
    expect(html).toContain("Jute bag");
    expect(html).toContain(formatMoney(450, "BDT"));
    expect(html).toContain("Handmade in Dhaka");
    expect(html).toContain("Add");
    expect(html).toContain("related here");
  });

  it("shows the range its options span, and the first option in stock on the button", () => {
    const html = render(
      product({
        variants: [
          { id: 1, publicId: "v1", name: "Small", price: 400, isSoldOut: true },
          { id: 2, publicId: "v2", name: "Medium", price: 500 },
          { id: 3, publicId: "v3", name: "Large", price: 700 },
        ],
      }),
    );

    expect(html).toContain(`${formatMoney(400, "BDT")} - ${formatMoney(700, "BDT")}`);
    // Small is sold out: Medium is chosen, so the button asks its price.
    expect(html).toContain(`<span class="font-mono">${formatMoney(500, "BDT")}</span>`);
  });

  it("shows the old price struck through when there is a discount", () => {
    const html = render(product({ price: 450, originalPrice: 600 }));

    expect(html).toContain("line-through");
    expect(html).toContain(formatMoney(600, "BDT"));
  });

  it("says sold out instead of offering the add button", () => {
    const html = render(product({ isSoldOut: true }));

    expect(html).toContain("Sold out");
    expect(html).not.toContain(`<span class="font-mono">${formatMoney(450, "BDT")}</span>`);
  });

  it("has no add button when the store does not take orders", () => {
    const html = render(product(), { meta: { disableCheckout: true } });

    expect(html).toContain("Jute bag");
    expect(html).not.toContain("fixed inset-x-0 bottom-0");
  });

  it("lists the product's links only when it has some", () => {
    expect(render(product())).not.toContain("More info");

    const html = render(product({ links: [{ title: "Care guide", url: "https://example.com/care" }] }));
    expect(html).toContain("More info");
    expect(html).toContain('href="https://example.com/care"');
  });
});
