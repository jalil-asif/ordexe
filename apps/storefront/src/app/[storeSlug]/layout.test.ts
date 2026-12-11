import { createElement, type ReactElement } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { ApiError } from "@ordexe/shared/lib/https";

const landing = vi.fn();

vi.mock("@ordexe/shared/storefront-api/public", () => ({
  getCachedPublicLandingData: (slug: string) => landing(slug),
}));
vi.mock("@/lib/storefront-base.server", () => ({
  getStorefrontBase: async () => ({ mode: "host", slug: "shapla", host: "shapla.ordexe.app" }),
}));
vi.mock("@/components/features/storefront/shared/StorefrontBaseProvider", () => ({ StorefrontBaseProvider: () => null }));
vi.mock("@/components/features/storefront/shared/StoreSummaryProvider", () => ({ StoreSummaryProvider: () => null }));
vi.mock("nextjs-toploader", () => ({ default: () => null }));
vi.mock("next/navigation", () => ({ notFound: () => { throw new Error("not found"); } }));

import NextTopLoader from "nextjs-toploader";
import StorefrontLayout from "./layout";
import { StorefrontBaseProvider } from "@/components/features/storefront/shared/StorefrontBaseProvider";
import { StoreSummaryProvider } from "@/components/features/storefront/shared/StoreSummaryProvider";

type Tree = ReactElement<{ value?: unknown; children?: unknown; color?: unknown }>;

const open = async () =>
  (await StorefrontLayout({
    children: createElement("main", null, "the page"),
    params: Promise.resolve({ storeSlug: "shapla" }),
  })) as Tree;

/** The progress bar, the summary the layout hands to the 404 page, and the page it wraps. */
const inside = async () => {
  const [bar, summary] = (await open()).props.children as Tree[];
  return { bar, summary, page: summary.props.children as ReactElement };
};

describe("the layout around every page of a store, its 404 page too", () => {
  beforeEach(() => vi.clearAllMocks());

  it("passes the page through, with no header or footer of its own", async () => {
    landing.mockResolvedValue({ store: { name: "Shapla" }, menus: [], categories: [] });

    const tree = await open();
    const { summary, page } = await inside();

    expect(tree.type).toBe(StorefrontBaseProvider);
    expect(summary.type).toBe(StoreSummaryProvider);
    expect(page.type).toBe("main");
  });

  it("hands the 404 page the store's name, logo and colour", async () => {
    landing.mockResolvedValue({
      store: { name: "Shapla", storeLogo: "https://img.example/l.png", brandColor: "#0f766e" },
      menus: [],
      categories: [],
    });

    const { summary } = await inside();

    expect(summary.props.value).toEqual({
      name: "Shapla",
      logo: "https://img.example/l.png",
      brandColor: "#0f766e",
    });
  });

  it("draws the progress bar between pages in the store's colour", async () => {
    landing.mockResolvedValue({ store: { name: "Shapla", brandColor: "#0f766e" }, menus: [], categories: [] });

    const { bar } = await inside();

    expect(bar.type).toBe(NextTopLoader);
    expect(bar.props.color).toBe("#0f766e");
  });

  it("falls back to Ordexe's colour when the store set none", async () => {
    landing.mockResolvedValue({ store: { name: "Shapla" }, menus: [], categories: [] });

    expect(((await inside()).summary.props.value as { brandColor: string }).brandColor).toMatch(/^#/);
  });

  it("still passes the page through while the API is down, with no summary", async () => {
    landing.mockRejectedValue(new Error("down"));

    const { bar, summary, page } = await inside();

    expect(summary.props.value).toBeNull();
    expect(page.type).toBe("main");
    expect(bar.props.color).toMatch(/^#/);
  });

  it("answers 404 for a store that does not exist", async () => {
    landing.mockRejectedValue(new ApiError({ message: "Store not found" }, 404));

    await expect(open()).rejects.toThrow("not found");
  });

  it("shows 'unavailable' instead of the page when the store is switched off", async () => {
    landing.mockResolvedValue({ store: { name: "Shapla", meta: { disableStore: true } }, menus: [], categories: [] });

    const tree = JSON.stringify(await open(), (_key, value) => (typeof value === "function" ? undefined : value));

    expect(tree).toContain("Store Unavailable");
    expect(tree).not.toContain("the page");
  });
});
