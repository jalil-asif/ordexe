import { createElement, type FC, type ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { StorefrontBase } from "@ordexe/shared/lib/storefront-path";
import type { StoreAppearance, StoreMenu } from "@ordexe/shared/types/storefront";
import type { ProductCategory } from "@ordexe/shared/types/product";

// The header is rendered as the server renders it: the HTML a visitor, and a
// search engine, gets before any script runs. The bag count is what the
// shopper's browser has saved, so the test stands one in.
vi.hoisted(() => vi.stubGlobal("localStorage", undefined));
const bag = vi.hoisted(() => ({ items: 0 }));
vi.mock("@/store/use-cart-store", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  useStoreCartTotalItems: () => bag.items,
}));
vi.mock("next/navigation", () => ({ useRouter: () => ({ push: () => {} }) }));
vi.mock("@ordexe/ui/components/media-image", () => ({
  MediaImage: ({ alt, src }: { alt: string; src: string }) => createElement("img", { alt, src }),
}));

const { StorefrontHeader } = await import("./StorefrontHeader");
const { StorefrontBaseProvider } = await import("./StorefrontBaseProvider");

const base: StorefrontBase = { mode: "path", slug: "shapla", host: null, canonicalHost: null };

const aStore = (rest: Partial<StoreAppearance> = {}) =>
  ({ name: "Shapla Lifestyle", brandColor: "#0f766e", ...rest }) as StoreAppearance;

const menu = (rest: Partial<StoreMenu>): StoreMenu =>
  ({ id: 1, publicId: "m1", storeId: 1, name: "Our story", link: "/pages/story", isSystem: false, sortOrder: 1, ...rest }) as StoreMenu;

const category = (rest: Partial<ProductCategory>): ProductCategory =>
  ({ id: 1, publicId: "c1", name: "Bags", slug: "bags", ...rest }) as ProductCategory;

const Provider = StorefrontBaseProvider as FC<{ value: StorefrontBase; children?: ReactNode }>;
const inStore = (child: ReactNode) => createElement(Provider, { value: base }, child);

const render = (
  store: StoreAppearance,
  menus: StoreMenu[] = [],
  categories: ProductCategory[] = [],
) =>
  renderToStaticMarkup(
    inStore(createElement(StorefrontHeader, { storeSlug: "shapla", base, store, menus, categories })),
  );

beforeEach(() => {
  bag.items = 0;
});

describe("the store header, as the server renders it", () => {
  it("has the store's name, a link home, and only the links the merchant added", () => {
    const html = render(aStore(), [
      menu({ id: 1, name: "Our story", link: "/pages/story" }),
      menu({ id: 2, name: "SystemHome", isSystem: true }),
    ]);

    expect(html).toContain("Shapla Lifestyle");
    // The logo and name are one link; the menu bar has its own Home link.
    expect(html).toMatch(/<a [^>]*href="\/shapla"[^>]*><div[^>]*>SH<\/div>/);
    expect(html).toContain("Our story");
    expect(html).toContain('href="/shapla/pages/story"');
    expect(html).not.toContain("SystemHome");
  });

  // The dev server once drew neither of these, because each sat in an
  // `asChild` slot holding a child the server built. This test only keeps both
  // in the page; it cannot reproduce that, which takes the real dev server.
  it("has the mobile menu button and the menu bar's Home link", () => {
    const html = render(aStore());

    expect(html).toMatch(/<button[^>]*>(?:(?!<\/button>)[\s\S])*Toggle menu/);
    expect(html).toMatch(/<a [^>]*href="\/shapla"[^>]*>Home<\/a>/);
  });

  // The category links sit in the dropdown and the mobile menu, which draw
  // only once opened; here the page can only show that the menu is there.
  it("has a Categories menu only when the store has categories", () => {
    expect(render(aStore())).not.toContain("Categories");
    expect(render(aStore(), [], [category({})])).toContain("Categories");
  });

  it("shows initials when the store has no logo, and the logo when it has one", () => {
    expect(render(aStore())).toContain(">SH<");
    const html = render(aStore({ storeLogo: "https://img.example/logo.png" }));
    expect(html).toContain('src="https://img.example/logo.png"');
    expect(html).not.toContain(">SH<");
  });

  it("shows the banner and its link only when the store set them", () => {
    expect(render(aStore())).not.toContain("Learn more");
    expect(render(aStore({ bannerText: "Eid sale" }))).not.toContain("Learn more");

    const html = render(aStore({ bannerText: "Eid sale", bannerLink: "https://example.com/eid" }));
    expect(html).toContain("Eid sale");
    expect(html).toContain("Learn more");
    expect(html).toContain('href="https://example.com/eid"');
  });

  it("shows the WhatsApp button only when the store has a phone", () => {
    expect(render(aStore())).not.toContain("WhatsApp");
    expect(render(aStore({ phone: "+8801712345678" }))).toContain("https://wa.me/8801712345678");
  });

  it("has a bag button to the cart, which says how many are in it", () => {
    expect(render(aStore())).toContain('aria-label="Bag"');
    expect(render(aStore())).toContain('href="/shapla/cart"');

    bag.items = 3;
    expect(render(aStore())).toContain('aria-label="Bag, 3 items"');
  });

  it("has no bag button while checkout is switched off", () => {
    const html = render(aStore({ meta: { disableCheckout: true } } as Partial<StoreAppearance>));

    expect(html).not.toContain("/shapla/cart");
  });

  it("has the search button, and no search box until it is opened", () => {
    const html = render(aStore());

    // The menu buttons say aria-expanded too; this is the search button's own.
    const button = html.match(/<button[^>]*aria-label="Search products"[^>]*>/)?.[0];
    expect(button).toContain('aria-expanded="false"');
    expect(html).not.toContain('role="search"');
  });
});
