import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import type { StoreAppearance } from "@ordexe/shared/types/storefront";

vi.mock("next/image", () => ({
  default: ({ alt }: { alt: string }) => createElement("img", { alt }),
}));

const { StorefrontFooter } = await import("./StorefrontFooter");

const store = { name: "Shapla", showPoweredBy: true } as StoreAppearance;
const render = (s?: StoreAppearance) => renderToStaticMarkup(createElement(StorefrontFooter, { store: s }));

describe("the storefront footer", () => {
  it("shows the year and store name, and a badge that opens Ordexe's home page", () => {
    const html = render(store);

    expect(html).toContain(`© ${new Date().getFullYear()} - Shapla`);
    // The test env's NEXT_PUBLIC_APP_URL: the badge is the app's address, not /signup.
    expect(html).toContain('href="http://localhost:3000"');
    expect(html).toContain("Create your Ordexe app");
  });

  it("leaves the badge out on a plan that removes it", () => {
    expect(render({ ...store, showPoweredBy: false })).not.toContain("Create your Ordexe app");
  });

  it("shows nothing when the store could not be read", () => {
    expect(render(undefined)).toBe("");
  });
});
