import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { describe, expect, it, vi } from "vitest";
import { createPermissions, PermissionsProvider } from "@/hooks/use-permissions";
import { storeQueryKey } from "@/hooks/use-stores";
import { Permission } from "@/lib/permissions";
import type { Store } from "@ordexe/shared/types/store";
import { WebsiteDesignLayout } from "./WebsiteDesignLayout";

vi.mock("next/navigation", () => ({
  usePathname: () => "/admin/stores/store-public-id/website/storefront",
  useRouter: () => ({ replace: () => {}, push: () => {} }),
}));
// The phone preview loads the storefront; it is not what is under test.
vi.mock("./WebsitePhonePreview", () => ({ WebsitePhonePreview: () => null }));

const STORE = "store-public-id";

/** The website pages' shared frame as a member holding exactly these permissions gets it, around a stand-in editor. */
function frame(granted: Permission[]) {
  const client = new QueryClient();
  client.setQueryData(storeQueryKey(STORE), { publicId: STORE, name: "Shapla", slug: "shapla" } as unknown as Store);
  const page = createElement(WebsiteDesignLayout, { storePublicId: STORE }, createElement("div", null, "THE EDITOR"));
  const permissions = createElement(PermissionsProvider, { value: createPermissions(granted) }, page);
  return renderToStaticMarkup(createElement(QueryClientProvider, { client }, permissions));
}

describe("WebsiteDesignLayout", () => {
  it("gives a member a tab for each page they may read, and none for a page they may not", () => {
    const html = frame([Permission.DESIGN_SECTIONS_READ, Permission.DESIGN_MENUS_READ, Permission.DESIGN_CHECKOUT_FIELDS_READ]);

    expect(html).toContain("Storefront");
    expect(html).toContain("Checkout");
    expect(html).toContain("Menu");
    expect(html).not.toContain("Appearance");
    expect(html).toContain("THE EDITOR");
  });

  it("adds the Appearance tab for a member who may read it", () => {
    expect(frame([Permission.DESIGN_APPEARANCE_READ])).toContain("Appearance");
  });

  it("does not make the editor view-only itself: each page's Access does, by its own permission", () => {
    const html = frame([Permission.DESIGN_SECTIONS_READ]);

    expect(html).not.toContain("View only");
    expect(html).not.toContain("<fieldset");
  });

  it("gives a member who may read none of the pages no tabs", () => {
    const html = frame([Permission.PRODUCTS_READ]);

    expect(html).not.toContain("Storefront");
    expect(html).not.toContain("Checkout");
    expect(html).not.toContain("Menu");
  });
});
