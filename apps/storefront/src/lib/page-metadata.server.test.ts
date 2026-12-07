import { beforeEach, describe, expect, it, vi } from "vitest";

const getLanding = vi.fn();
vi.mock("@ordexe/shared/storefront-api/public", () => ({
  getCachedPublicLandingData: (slug: string) => getLanding(slug),
}));

import { NOINDEX, storePageMetadata } from "./page-metadata.server";

const landing = (store: object) => ({ store: { name: "Shapla", ...store } });

describe("storePageMetadata", () => {
  beforeEach(() => vi.clearAllMocks());

  it("titles the page in the store's style, with the brand", async () => {
    getLanding.mockResolvedValue(landing({ showSeoBranding: true }));
    expect(await storePageMetadata("shapla", "Shopping Bag")).toEqual({
      title: { absolute: "Shopping Bag - Shapla | Ordexe" },
      robots: undefined,
    });
  });

  it("drops the brand on a plan that removes it", async () => {
    getLanding.mockResolvedValue(landing({ showSeoBranding: false }));
    expect(await storePageMetadata("shapla", "Confirm Order")).toMatchObject({
      title: { absolute: "Confirm Order - Shapla" },
    });
  });

  it("keeps the page's own robots, unless the store turned indexing off or is closed", async () => {
    const own = { index: false, follow: true };
    getLanding.mockResolvedValue(landing({}));
    expect((await storePageMetadata("shapla", "Search", own)).robots).toBe(own);

    getLanding.mockResolvedValue(landing({ allowIndexing: false }));
    expect((await storePageMetadata("shapla", "Search", own)).robots).toBe(NOINDEX);

    getLanding.mockResolvedValue(landing({ meta: { disableStore: true } }));
    expect((await storePageMetadata("shapla", "Search", own)).robots).toBe(NOINDEX);
  });

  it("keeps the plain page name when the store can't be read", async () => {
    getLanding.mockRejectedValue(new Error("down"));
    expect(await storePageMetadata("shapla", "Search", NOINDEX)).toEqual({
      title: "Search",
      robots: NOINDEX,
    });
  });
});
