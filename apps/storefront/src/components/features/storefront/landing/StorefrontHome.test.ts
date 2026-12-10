import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import {
  STOREFRONT_SECTION_LAYOUT,
  STOREFRONT_SECTION_TYPE,
  type PublicLandingData,
  type StorefrontSection,
} from "@ordexe/shared/types/storefront";
import type { StorefrontBase } from "@ordexe/shared/lib/storefront-path";
import { formatMoney } from "@ordexe/shared/lib/format";

vi.hoisted(() => vi.stubGlobal("localStorage", undefined));
vi.mock("@/store/use-cart-store", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  useStoreCartItems: () => [],
  useCartStore: (select: (state: unknown) => unknown) => select({ addItem: () => {} }),
}));
vi.mock("@ordexe/ui/components/media-image", () => ({
  MediaImage: ({ alt, src }: { alt: string; src: string }) => createElement("img", { alt, src }),
}));

const { StorefrontHome } = await import("./StorefrontHome");

const hostBase = { mode: "host", slug: "shapla", host: "shapla.ordexe.app", canonicalHost: null } as const;
const pathBase = { mode: "path", slug: "shapla", host: null, canonicalHost: null } as const;

const section = (rest: Partial<StorefrontSection>): StorefrontSection => ({
  id: 1,
  publicId: "s1",
  storeId: 1,
  layout: STOREFRONT_SECTION_LAYOUT.GRID,
  sortOrder: 1,
  ...rest,
});

const landing = (sections: StorefrontSection[], store = {}, categories: object[] = []): PublicLandingData =>
  ({ store: { name: "Shapla", ...store }, menus: [], categories, sections }) as unknown as PublicLandingData;

const render = (data: PublicLandingData, base: StorefrontBase = hostBase) =>
  renderToStaticMarkup(createElement(StorefrontHome, { storeSlug: "shapla", landing: data, base }));

describe("the store's home page", () => {
  it("says there is nothing yet when the store has no sections", () => {
    const html = render(landing([]));

    expect(html).toContain("No items available right now");
    expect(html).toContain("Shapla");
  });

  it("shows text and link sections", () => {
    const html = render(
      landing([
        section({ id: 1, type: STOREFRONT_SECTION_TYPE.TEXT, title: "Welcome", config: { description: "Handmade in Dhaka" } }),
        section({ id: 2, type: STOREFRONT_SECTION_TYPE.LINK, title: "Our Facebook", config: { url: "https://facebook.com/shapla" } }),
      ]),
    );

    expect(html).toContain("Welcome");
    expect(html).toContain("Handmade in Dhaka");
    expect(html).toContain('href="https://facebook.com/shapla"');
  });

  it("lists a category's products, each linking to its page, and a View all link when featured", () => {
    const data = landing([
      section({
        type: STOREFRONT_SECTION_TYPE.PRODUCT_CATEGORY,
        config: { featureProducts: true },
        category: { id: 9, publicId: "c9", name: "Bags", slug: "bags" },
        products: [{ id: 1, publicId: "p1", name: "Jute bag", slug: "jute-bag", price: 450 }],
      }),
    ]);

    const onItsHost = render(data);
    expect(onItsHost).toContain("Bags");
    expect(onItsHost).toContain("Jute bag");
    expect(onItsHost).toContain('href="/products/jute-bag"');
    expect(onItsHost).toContain('href="/categories/bags"');

    // On the app's own host the store's slug is part of every address.
    const onTheApp = render(data, pathBase);
    expect(onTheApp).toContain('href="/shapla/products/jute-bag"');
    expect(onTheApp).toContain('href="/shapla/categories/bags"');
  });

  it("draws the banner, the category chips and every kind of section, on a store's host and on the app's", () => {
    const T = STOREFRONT_SECTION_TYPE;
    const data = landing(
      [
        section({ id: 1, type: T.IMAGE, title: "Sale", image: "https://media.ordexe.app/sale.jpg", config: { link: "/sale" } }),
        section({ id: 2, type: T.VIDEO, title: "Film", config: { videoUrl: "https://www.youtube.com/watch?v=dQw4w9WgXcQ" } }),
        section({ id: 3, type: T.COUNTDOWN, title: "Eid sale", config: { description: "Ends soon", targetDate: "2099-01-01T00:00:00Z" } }),
        section({ id: 4, type: T.MAP, title: "Visit us", config: { latitude: 23.8, longitude: 90.4, address: "Dhaka" } }),
        section({
          id: 5,
          type: T.PRODUCT_CATEGORY,
          layout: STOREFRONT_SECTION_LAYOUT.LIST,
          config: { featureProducts: true },
          category: { id: 1, publicId: "c1", name: "Bags", slug: "bags" },
          products: [{ id: 1, publicId: "p1", name: "Jute bag", slug: "jute-bag", price: 450, description: "<p>Hand woven</p>" }],
        }),
      ],
      { bannerImage: "https://media.ordexe.app/banner.jpg", showCategories: true, currency: "USD" },
      [
        { id: 1, publicId: "c1", name: "Bags", slug: "bags", image: "https://media.ordexe.app/bags.jpg" },
        // A category without a slug is reached by its public id.
        { id: 2, publicId: "c2", name: "Shoes", slug: "", image: null },
      ],
    );

    for (const [base, prefix] of [[hostBase, ""], [pathBase, "/shapla"]] as const) {
      const html = render(data, base);

      expect(html).toContain("banner.jpg");
      expect(html).toContain("Shop by category");
      expect(html).toContain(`href="${prefix}/categories/bags"`);
      expect(html).toContain(`href="${prefix}/categories/c2"`);
      expect(html).toContain('href="/sale"');
      expect(html).toContain("youtube.com/embed/dQw4w9WgXcQ");
      expect(html).toContain("Eid sale");
      expect(html).toContain("Store location map");
      expect(html).toContain("Hand woven");
      expect(html).toContain(formatMoney(450, "USD"));
      expect(html).toContain(`href="${prefix}/products/jute-bag"`);
      expect(html).toContain("View all");
    }
  });

  it("leaves out a closed store's add buttons", () => {
    const sections = [
      section({
        type: STOREFRONT_SECTION_TYPE.PRODUCT_CATEGORY,
        products: [{ id: 1, publicId: "p1", name: "Jute bag", slug: "jute-bag", price: 450 }],
      }),
    ];

    expect(render(landing(sections))).toContain(">Add<");
    expect(render(landing(sections, { meta: { disableCheckout: true } }))).not.toContain(">Add<");
  });
});
