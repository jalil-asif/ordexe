import { createElement, isValidElement, type ReactNode } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";

const landing = vi.fn();

vi.mock("@ordexe/shared/storefront-api/public", () => ({
  getCachedPublicLandingData: (slug: string) => landing(slug),
}));
vi.mock("@/lib/storefront-base.server", () => ({
  getStorefrontBase: async () => ({ mode: "host", slug: "shapla", host: "shapla.ordexe.app" }),
}));
// The pieces are not under test; they only need to be told apart.
vi.mock("@/components/features/storefront/shared/StorefrontHeader", () => ({ StorefrontHeader: () => null }));
vi.mock("@/components/features/storefront/shared/StorefrontFooter", () => ({ StorefrontFooter: () => null }));
vi.mock("@/components/features/storefront/shared/StorefrontBaseProvider", () => ({ StorefrontBaseProvider: () => null }));
vi.mock("next/navigation", () => ({ notFound: () => { throw new Error("not found"); } }));

import ShopLayout from "./layout";
import { StorefrontHeader } from "@/components/features/storefront/shared/StorefrontHeader";
import { HeaderRetry } from "@/components/features/storefront/shared/HeaderRetry";

/** Every element type in the tree the layout returns, without rendering it. */
const typesIn = (node: ReactNode): unknown[] =>
  Array.isArray(node)
    ? node.flatMap(typesIn)
    : isValidElement(node)
      ? [node.type, ...typesIn((node.props as { children?: ReactNode }).children)]
      : [];

const open = async () =>
  typesIn(
    await ShopLayout({
      children: createElement("main", null, "the page"),
      params: Promise.resolve({ storeSlug: "shapla" }),
    }),
  );

describe("the layout around a store's pages", () => {
  beforeEach(() => vi.clearAllMocks());

  it("draws the header above the page when the store loaded", async () => {
    landing.mockResolvedValue({ store: { name: "Shapla" }, menus: [], categories: [] });

    const types = await open();

    expect(types).toContain(StorefrontHeader);
    expect(types).not.toContain(HeaderRetry);
    expect(types).toContain("main");
  });

  it("still draws the page while the API is down, and asks again for the header", async () => {
    landing.mockRejectedValue(new Error("down"));

    const types = await open();

    expect(types).not.toContain(StorefrontHeader);
    expect(types).toContain(HeaderRetry);
    expect(types).toContain("main");
  });
});
