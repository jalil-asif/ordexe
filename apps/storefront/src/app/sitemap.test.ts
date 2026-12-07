import { beforeEach, describe, expect, it, vi } from "vitest";

const getRequestHost = vi.fn();
const resolveHostCached = vi.fn();
const getPublicSitemap = vi.fn();

vi.mock("@/lib/request-host.server", () => ({
  getRequestHost: () => getRequestHost(),
}));
vi.mock("@/lib/resolve-host-cache", () => ({
  resolveHostCached: (host: string) => resolveHostCached(host),
}));
vi.mock("@ordexe/shared/storefront-api/public", () => ({
  getPublicSitemap: (slug: string) => getPublicSitemap(slug),
}));

import { ApiError } from "@ordexe/shared/lib/https";
import sitemap from "./sitemap";

const shop = {
  host: "shapla.ordexe.app",
  kind: { kind: "subdomain", slug: "shapla" },
  origin: "https://shapla.ordexe.app",
};

describe("sitemap", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    getRequestHost.mockResolvedValue(shop);
    resolveHostCached.mockResolvedValue({ slug: "shapla", canonicalHost: shop.host });
    getPublicSitemap.mockResolvedValue({
      categories: [["shirts", 1767225600]],
      products: [["blue-shirt", 1767229200]],
    });
  });

  it("lists the home page, categories and products with their dates, frequency and priority", async () => {
    expect(await sitemap()).toEqual([
      { url: "https://shapla.ordexe.app/", changeFrequency: "daily", priority: 1 },
      {
        url: "https://shapla.ordexe.app/categories/shirts",
        lastModified: new Date("2026-01-01T00:00:00Z"),
        changeFrequency: "weekly",
        priority: 0.7,
      },
      {
        url: "https://shapla.ordexe.app/products/blue-shirt",
        lastModified: new Date("2026-01-01T01:00:00Z"),
        changeFrequency: "weekly",
        priority: 0.8,
      },
    ]);
    // One read for the whole store, however many products it has.
    expect(getPublicSitemap).toHaveBeenCalledTimes(1);
    expect(getPublicSitemap).toHaveBeenCalledWith("shapla");
  });

  it("lists nothing for a store that turned indexing off", async () => {
    getPublicSitemap.mockResolvedValue(null);
    expect(await sitemap()).toEqual([]);
  });

  it("lists only the home page for a store the API says is closed or unknown", async () => {
    getPublicSitemap.mockRejectedValue(new ApiError({ message: "Store not found" }, 404));
    expect(await sitemap()).toEqual([
      { url: "https://shapla.ordexe.app/", changeFrequency: "daily", priority: 1 },
    ]);
  });

  it("fails, instead of answering a thin 200 a CDN would keep, when the API is down", async () => {
    getPublicSitemap.mockRejectedValue(new ApiError({ message: "down" }, 503));
    await expect(sitemap()).rejects.toThrow("down");
  });

  it("lists nothing on a host that is not a store's", async () => {
    getRequestHost.mockResolvedValue({ ...shop, kind: { kind: "apex" } });
    expect(await sitemap()).toEqual([]);
    expect(getPublicSitemap).not.toHaveBeenCalled();
  });

  it("lists nothing on a custom domain that redirects to another host", async () => {
    getRequestHost.mockResolvedValue({
      host: "old.example.com",
      kind: { kind: "custom" },
      origin: "https://old.example.com",
    });
    resolveHostCached.mockResolvedValue({ slug: "shapla", canonicalHost: "www.example.com" });
    expect(await sitemap()).toEqual([]);
  });
});
