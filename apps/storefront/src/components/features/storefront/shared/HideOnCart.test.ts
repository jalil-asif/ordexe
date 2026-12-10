import { createElement, type FC, type ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import type { StorefrontBase } from "@ordexe/shared/lib/storefront-path";

const browser = vi.hoisted(() => ({ pathname: "/" as string | null }));
vi.mock("next/navigation", () => ({ usePathname: () => browser.pathname }));

const { HideOnCart } = await import("./HideOnCart");
// The provider's `children` is required; createElement takes children as arguments, so say it is optional.
const Provider = (await import("./StorefrontBaseProvider")).StorefrontBaseProvider as FC<{
  value: StorefrontBase;
  children?: ReactNode;
}>;

const onItsHost: StorefrontBase = { mode: "host", slug: "shapla", host: "shapla.ordexe.app", canonicalHost: null };
const onTheApp: StorefrontBase = { mode: "path", slug: "shapla", host: null, canonicalHost: null };

/** What the footer's wrapper shows at this address. */
const shows = (pathname: string | null, base: StorefrontBase) => {
  browser.pathname = pathname;
  const html = renderToStaticMarkup(
    createElement(Provider, { value: base }, createElement(HideOnCart, null, "FOOTER")),
  );
  return html.includes("FOOTER");
};

describe("the footer's wrapper", () => {
  it("hides the footer on the bag page, on a store's own host and on the app's", () => {
    expect(shows("/cart", onItsHost)).toBe(false);
    expect(shows("/shapla/cart", onTheApp)).toBe(false);
  });

  it("keeps it on every other page, even one called cart", () => {
    expect(shows("/", onItsHost)).toBe(true);
    expect(shows("/products/cart", onItsHost)).toBe(true);
    expect(shows("/categories/cart", onItsHost)).toBe(true);
    expect(shows("/shapla/products/cart", onTheApp)).toBe(true);
    expect(shows(null, onItsHost)).toBe(true);
  });
});
