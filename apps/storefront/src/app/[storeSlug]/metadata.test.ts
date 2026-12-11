import { beforeEach, describe, expect, it, vi } from "vitest";

const landing = vi.fn();
const product = vi.fn();

vi.mock("@ordexe/shared/storefront-api/public", () => ({
  getCachedPublicLandingData: (slug: string) => landing(slug),
  getCachedPublicProductDetail: (slug: string, id: string) => product(slug, id),
  getCachedPublicCategoryProducts: vi.fn(),
}));
vi.mock("@/lib/storefront-base.server", () => ({
  getStorefrontBase: async () => ({ mode: "host", slug: "shapla", host: "shapla.ordexe.app" }),
}));
// The pages' own components are not under test.
vi.mock("@/components/features/storefront/shared/StorefrontBaseProvider", () => ({ StorefrontBaseProvider: () => null }));
vi.mock("@/components/features/storefront/product/ProductDetails", () => ({ ProductDetails: () => null }));
vi.mock("@/components/features/storefront/category/CategoryProducts", () => ({ CategoryProducts: () => null }));
vi.mock("next/navigation", () => ({ notFound: () => { throw new Error("not found"); } }));

import { generateMetadata as layoutMetadata } from "./layout";
import { generateMetadata as productMetadata } from "./(shop)/products/[productSlugOrId]/page";
import { generateMetadata as categoryMetadata } from "./(shop)/categories/[categorySlug]/page";

const store = { name: "Shapla", description: "Handmade bags", showSeoBranding: true, storeLogo: "https://cdn/logo.png" };
const params = <T extends object>(rest: T) => ({ params: Promise.resolve({ storeSlug: "shapla", ...rest }) });

describe("the home page's metadata", () => {
  beforeEach(() => vi.clearAllMocks());

  it("uses the store's own title and description, with the brand", async () => {
    landing.mockResolvedValue({ store: { ...store, seoTitle: "Bags from Dhaka", seoDescription: "Custom bags" } });
    const meta = await layoutMetadata(params({}));

    expect(meta.title).toBe("Bags from Dhaka | Ordexe");
    expect(meta.description).toBe("Custom bags | Ordexe");
    expect(meta.robots).toBeUndefined();
  });

  it("falls back to the store's name and description, and drops the brand when the plan removes it", async () => {
    landing.mockResolvedValue({ store: { ...store, showSeoBranding: false } });
    const meta = await layoutMetadata(params({}));

    expect(meta.title).toBe("Shapla");
    expect(meta.description).toBe("Handmade bags");
  });

  it("adds the store's ownership meta tags as name and content, and nothing when it has none", async () => {
    landing.mockResolvedValue({ store: { ...store, customMeta: [{ name: "google-site-verification", content: "abc_123" }] } });
    expect((await layoutMetadata(params({}))).other).toEqual({ "google-site-verification": ["abc_123"] });

    landing.mockResolvedValue({ store });
    expect((await layoutMetadata(params({}))).other).toEqual({});
  });

  it("gives one value per tag when a name is used again, in order", async () => {
    landing.mockResolvedValue({
      store: {
        ...store,
        customMeta: [
          { name: "google-site-verification", content: "ownerOne1" },
          { name: "msvalidate.01", content: "b1" },
          { name: "google-site-verification", content: "ownerTwo2" },
        ],
      },
    });
    expect((await layoutMetadata(params({}))).other).toEqual({
      "google-site-verification": ["ownerOne1", "ownerTwo2"],
      "msvalidate.01": ["b1"],
    });
  });

  it("sends no description at all when the store has none", async () => {
    landing.mockResolvedValue({ store: { ...store, description: null } });
    expect((await layoutMetadata(params({}))).description).toBeUndefined();
  });

  it("shares the sharing image, else the Ordexe card; the tab shows the favicon, else the logo", async () => {
    landing.mockResolvedValue({ store: { ...store, seoImage: "https://cdn/share.png", favicon: "https://cdn/fav.png" } });
    let meta = await layoutMetadata(params({}));
    expect(meta.openGraph?.images).toEqual(["https://cdn/share.png"]);
    expect(meta.icons).toMatchObject({ icon: "https://cdn/fav.png" });

    landing.mockResolvedValue({ store });
    meta = await layoutMetadata(params({}));
    expect(meta.openGraph?.images).toEqual(["/images/share-placeholder.png"]);
    expect(meta.icons).toMatchObject({ icon: "https://cdn/logo.png" });
  });

  it("shares the Ordexe card on every plan, as a large preview", async () => {
    landing.mockResolvedValue({ store: { ...store, showSeoBranding: false } });
    const meta = await layoutMetadata(params({}));
    expect(meta.openGraph?.images).toEqual(["/images/share-placeholder.png"]);
    expect(meta.twitter).toMatchObject({ card: "summary_large_image", images: ["/images/share-placeholder.png"] });
  });

  it("tells search engines to stay away when indexing is off or the store is closed", async () => {
    landing.mockResolvedValue({ store: { ...store, allowIndexing: false } });
    expect((await layoutMetadata(params({}))).robots).toEqual({ index: false, follow: false });

    landing.mockResolvedValue({ store: { ...store, meta: { disableStore: true } } });
    expect((await layoutMetadata(params({}))).robots).toEqual({ index: false, follow: false });
  });
});

describe("a product page's metadata", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    landing.mockResolvedValue({ store });
    product.mockResolvedValue({ name: "Blue Shirt", slug: "blue-shirt", description: "<p>Soft cotton</p>", images: [{ url: "https://cdn/shirt.png" }] });
  });
  const open = () => productMetadata(params({ productSlugOrId: "blue-shirt" }));

  it("is titled Product - Store | Ordexe, and shared by its bare name with the store's image, not its photo", async () => {
    landing.mockResolvedValue({ store: { ...store, seoImage: "https://cdn/share.png" } });
    const meta = await open();

    expect(meta.title).toEqual({ absolute: "Blue Shirt - Shapla | Ordexe" });
    expect(meta.openGraph).toMatchObject({ title: "Blue Shirt", siteName: "Shapla", description: "Soft cotton", images: ["https://cdn/share.png"] });
    expect(meta.alternates?.canonical).toBe("/products/blue-shirt");
  });

  it("shares the store's image whether or not the product has a photo, else the plain Ordexe image", async () => {
    expect((await open()).openGraph?.images).toEqual(["/images/share-placeholder.png"]);

    landing.mockResolvedValue({ store: { ...store, seoImage: "https://cdn/share.png" } });
    expect((await open()).openGraph?.images).toEqual(["https://cdn/share.png"]);
    product.mockResolvedValue({ name: "Blue Shirt", slug: "blue-shirt", images: [] });
    expect((await open()).openGraph?.images).toEqual(["https://cdn/share.png"]);
  });

  it("drops the brand when the plan removes it", async () => {
    landing.mockResolvedValue({ store: { ...store, showSeoBranding: false } });
    expect((await open()).title).toEqual({ absolute: "Blue Shirt - Shapla" });
  });

  it("still shares the Ordexe card when the store can't be read", async () => {
    product.mockResolvedValue({ name: "Blue Shirt", slug: "blue-shirt", images: [] });
    landing.mockRejectedValue(new Error("down"));
    expect((await open()).openGraph?.images).toEqual(["/images/share-placeholder.png"]);
  });
});

describe("a category page's metadata", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    landing.mockResolvedValue({ store, categories: [{ slug: "shirts", publicId: "c1", name: "Shirts", description: null, image: "https://cdn/shirts.png" }] });
  });

  it("is titled Category - Store | Ordexe, with the store's image, not the category's", async () => {
    landing.mockResolvedValue({ store: { ...store, seoImage: "https://cdn/share.png" }, categories: [{ slug: "shirts", publicId: "c1", name: "Shirts", description: null, image: "https://cdn/shirts.png" }] });
    const meta = await categoryMetadata(params({ categorySlug: "shirts" }));

    expect(meta.title).toEqual({ absolute: "Shirts - Shapla | Ordexe" });
    expect(meta.openGraph).toMatchObject({ title: "Shirts", images: ["https://cdn/share.png"] });
    expect(meta.description).toBe("Browse all products in Shirts at Shapla.");
  });

  it("calls the page of every product All products", async () => {
    const meta = await categoryMetadata(params({ categorySlug: "all" }));

    expect(meta.title).toEqual({ absolute: "All products - Shapla | Ordexe" });
    expect(meta.description).toBe("Browse all products at Shapla.");
  });
});
