import { afterEach, describe, expect, it, vi } from "vitest";
import { resolveStoreLink, storefrontPath } from "./storefront-path";
import { storeSlugSchema } from "../schemas/store-slug.schema";

/** Host and URL helpers read NEXT_PUBLIC_* once, at import. */
async function loadWith(env: Record<string, string>) {
  vi.resetModules();
  for (const [key, value] of Object.entries(env)) vi.stubEnv(key, value);
  return {
    host: await import("./storefront-host"),
    url: await import("./storefront-url"),
  };
}

afterEach(() => {
  vi.unstubAllEnvs();
});

describe("storefrontPath", () => {
  const host = { mode: "host", slug: "myshop" } as const;
  const path = { mode: "path", slug: "myshop" } as const;

  it("keeps paths at the root of a store host", () => {
    expect(storefrontPath(host, "/cart")).toBe("/cart");
    expect(storefrontPath(host)).toBe("/");
  });

  it("prefixes the slug in path mode", () => {
    expect(storefrontPath(path, "/cart")).toBe("/myshop/cart");
    expect(storefrontPath(path, "cart")).toBe("/myshop/cart");
    expect(storefrontPath(path)).toBe("/myshop");
  });
});

describe("resolveStoreLink", () => {
  const host = { mode: "host", slug: "myshop" } as const;

  it("rebuilds in-store links for the current host", () => {
    expect(resolveStoreLink(host, "/myshop/categories/shoes")).toBe("/categories/shoes");
    expect(resolveStoreLink(host, "/myshop")).toBe("/");
    expect(resolveStoreLink(host, "categories/shoes")).toBe("/categories/shoes");
  });

  it("passes external links through and blocks unsafe schemes", () => {
    expect(resolveStoreLink(host, "https://example.com/a")).toBe("https://example.com/a");
    expect(resolveStoreLink(host, "#top")).toBe("#top");
    expect(resolveStoreLink(host, "javascript:alert(1)")).toBe("#");
    expect(resolveStoreLink(host, "")).toBe("#");
  });
});

describe("classifyHost", () => {
  it("serves every host in path mode", async () => {
    const { host } = await loadWith({ NEXT_PUBLIC_STOREFRONT_ROOT_DOMAIN: "" });
    expect(host.classifyHost("myshop.ordexe.app")).toEqual({ kind: "path" });
  });

  it("sorts hosts under the root domain", async () => {
    const { host } = await loadWith({ NEXT_PUBLIC_STOREFRONT_ROOT_DOMAIN: "ordexe.app" });
    expect(host.classifyHost("ordexe.app")).toEqual({ kind: "apex" });
    expect(host.classifyHost("www.ordexe.app")).toEqual({ kind: "apex" });
    expect(host.classifyHost("myshop.ordexe.app")).toEqual({ kind: "subdomain", slug: "myshop" });
    expect(host.classifyHost("shops.ordexe.app")).toEqual({ kind: "reserved" });
    expect(host.classifyHost("help.ordexe.app")).toEqual({ kind: "reserved" });
    expect(host.classifyHost("a.b.ordexe.app")).toEqual({ kind: "reserved" });
    expect(host.classifyHost("www.myshop.com")).toEqual({ kind: "custom" });
  });

  it("normalises the Host header", async () => {
    const { host } = await loadWith({ NEXT_PUBLIC_STOREFRONT_ROOT_DOMAIN: "ordexe.app" });
    expect(host.normalizeHost(" MyShop.Ordexe.app:443 ")).toBe("myshop.ordexe.app");
  });
});

describe("getStorefrontBaseUrl", () => {
  it("prefers the API's canonical URL, then the custom domain", async () => {
    const { url } = await loadWith({ NEXT_PUBLIC_STOREFRONT_ROOT_DOMAIN: "ordexe.app" });
    expect(url.getStorefrontBaseUrl({ slug: "myshop", storefrontUrl: "https://shop.com/" })).toBe("https://shop.com");
    expect(url.getStorefrontBaseUrl({ slug: "myshop", primaryDomain: "www.shop.com" })).toBe("https://www.shop.com");
  });

  it("builds the subdomain, or the path when subdomains are off", async () => {
    const host = await loadWith({
      NEXT_PUBLIC_STOREFRONT_ROOT_DOMAIN: "ordexe.app",
      NEXT_PUBLIC_STOREFRONT_URL: "https://ordexe.app",
    });
    expect(host.url.getStorefrontBaseUrl({ slug: "myshop" })).toBe("https://myshop.ordexe.app");

    const path = await loadWith({
      NEXT_PUBLIC_STOREFRONT_ROOT_DOMAIN: "",
      NEXT_PUBLIC_STOREFRONT_URL: "http://localhost:3001",
    });
    expect(path.url.getStorefrontBaseUrl({ slug: "myshop" })).toBe("http://localhost:3001/myshop");
    expect(path.host.formatStoreAddress("myshop")).toBe("localhost:3001/myshop");
  });

  it("takes the storefront's port, never the dashboard's", async () => {
    const { url } = await loadWith({
      NEXT_PUBLIC_STOREFRONT_ROOT_DOMAIN: "localhost",
      NEXT_PUBLIC_APP_URL: "http://localhost:3000",
      NEXT_PUBLIC_STOREFRONT_URL: "http://localhost:3001",
    });
    expect(url.getStorefrontBaseUrl({ slug: "myshop" })).toBe("http://myshop.localhost:3001");
  });
});

describe("storeSlugSchema", () => {
  it("accepts a DNS label and refuses reserved words", () => {
    expect(storeSlugSchema.safeParse("My-Shop").success).toBe(true);
    for (const slug of ["api", "www", "shops", "healthz", "admin"]) {
      expect(storeSlugSchema.safeParse(slug).success).toBe(false);
    }
    expect(storeSlugSchema.safeParse("-bad").success).toBe(false);
    expect(storeSlugSchema.safeParse("ab").success).toBe(false);
  });
});
