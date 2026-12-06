import { createElement, type ComponentType } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { describe, expect, it, vi } from "vitest";
import { teamKeys } from "@/hooks/use-team";
import { checkoutFieldsQueryKey, storeMenusQueryKey, storefrontSectionsQueryKey } from "@/hooks/use-website-design";
import { isAdminMember, type StoreMembership } from "@/types/team";
import { STOREFRONT_SECTION_TYPE, type StoreMenu, type StorefrontSection } from "@ordexe/shared/types/storefront";
import { AppearanceManager } from "./appearance/AppearanceManager";
import { CheckoutManager } from "./checkout/CheckoutManager";
import { MenuManager } from "./menu/MenuManager";
import { StoreDesignProvider } from "./store-design-context";
import { StorefrontManager } from "./storefront/StorefrontManager";

vi.mock("next/navigation", () => ({ useRouter: () => ({ replace: () => {}, push: () => {} }) }));

const STORE = "store-public-id";

// One section of every type, so every card is drawn. The image shows on the image and countdown cards.
const SECTION_TYPES = Object.values(STOREFRONT_SECTION_TYPE);
const sections = SECTION_TYPES.map((type, index) => ({
  id: index + 1,
  publicId: `section-${index + 1}`,
  storeId: 1,
  type,
  title: type === STOREFRONT_SECTION_TYPE.TEXT ? "About our shop" : `Section ${index + 1}`,
  layout: "list",
  config: { description: "Open since 2020" },
  image: "https://example.com/banner.png",
  sortOrder: index + 1,
})) as unknown as StorefrontSection[];

const menus = [
  { id: 1, publicId: "menu-1", storeId: 1, label: "FAQ", link: "#faq", isSystem: false, sortOrder: 1 },
  { id: 2, publicId: "menu-2", storeId: 1, label: "Contact", link: "#contact", isSystem: false, sortOrder: 2 },
] as StoreMenu[];

const count = (html: string, needle: string) => html.split(needle).length - 1;

/** One website editor as someone who may (or may only look) sees it, with the data already in the cache. */
function editor(Manager: ComponentType, canEdit: boolean) {
  const client = new QueryClient();
  client.setQueryData(storefrontSectionsQueryKey(STORE), sections);
  client.setQueryData(storeMenusQueryKey(STORE), menus);
  client.setQueryData(checkoutFieldsQueryKey(STORE), []);
  const provider = createElement(StoreDesignProvider, { storePublicId: STORE, canEdit }, createElement(Manager));
  return renderToStaticMarkup(createElement(QueryClientProvider, { client }, provider));
}

/** The Appearance page as someone with this membership gets it: the guard reads the membership. */
function appearancePage(membership: StoreMembership) {
  const client = new QueryClient();
  client.setQueryData(teamKeys.me(STORE), membership);
  const provider = createElement(
    StoreDesignProvider,
    { storePublicId: STORE, canEdit: isAdminMember(membership) },
    createElement(AppearanceManager),
  );
  return renderToStaticMarkup(createElement(QueryClientProvider, { client }, provider));
}

describe("the website editors for someone who may only look", () => {
  it("storefront: shows every kind of section, with no Add, reorder, delete or image controls", () => {
    const html = editor(StorefrontManager, false);

    expect(count(html, "Order #")).toBe(SECTION_TYPES.length);
    expect(html).toContain("About our shop");
    expect(html).not.toContain("Add storefront section");
    expect(html).not.toContain('title="Move up"');
    expect(html).not.toContain('title="Delete section"');
    expect(html).not.toContain("Changes save automatically");
    expect(html).not.toContain("Remove image");
    expect(html).not.toContain("Upload image");
  });

  it("menu: shows the links, with no Add, reorder or delete", () => {
    const html = editor(MenuManager, false);

    expect(html).toContain("FAQ");
    expect(html).toContain("Contact");
    expect(html).not.toContain("Add menu link");
    expect(html).not.toContain('title="Move up"');
    expect(html).not.toContain('title="Delete menu item"');
  });

  it("checkout: says there are no fields, and offers neither to set them up nor to restore them", () => {
    const html = editor(CheckoutManager, false);

    expect(html).toContain("No checkout fields configured");
    expect(html).not.toContain("Initialize default fields");
    expect(html).not.toContain("Restore defaults");
  });
});

describe("the website editors for the owner and admins", () => {
  it("storefront: every kind of section has its reorder and delete, and Add is there", () => {
    const html = editor(StorefrontManager, true);

    expect(count(html, "Order #")).toBe(SECTION_TYPES.length);
    expect(count(html, 'title="Move up"')).toBe(SECTION_TYPES.length);
    expect(count(html, 'title="Delete section"')).toBe(SECTION_TYPES.length);
    expect(html).toContain("Add storefront section");
    expect(html).toContain("Changes save automatically");
    // The image and countdown cards.
    expect(html).toContain("Remove image");
    expect(html).toContain("Upload image");
  });

  it("menu: Add, reorder and delete are there", () => {
    const html = editor(MenuManager, true);

    expect(html).toContain("Add menu link");
    expect(html).toContain('title="Move up"');
    expect(html).toContain('title="Delete menu item"');
  });

  it("checkout: can set up the default fields", () => {
    expect(editor(CheckoutManager, true)).toContain("Initialize default fields");
  });
});

describe("the appearance page", () => {
  it("is closed to staff", () => {
    expect(appearancePage({ role: "staff", isOwner: false })).toContain("Access Denied");
  });

  it("is open to the owner and to admins", () => {
    for (const membership of [{ role: "admin", isOwner: true }, { role: "admin", isOwner: false }] as const) {
      expect(appearancePage(membership)).not.toContain("Access Denied");
    }
  });
});
