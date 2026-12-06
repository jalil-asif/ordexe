import { createElement, type ComponentType } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { describe, expect, it, vi } from "vitest";
import AppearancePage from "@/app/(app)/admin/stores/[storeId]/website/appearance/page";
import CheckoutPage from "@/app/(app)/admin/stores/[storeId]/website/checkout/page";
import MenuPage from "@/app/(app)/admin/stores/[storeId]/website/menu/page";
import StorefrontPage from "@/app/(app)/admin/stores/[storeId]/website/storefront/page";
import { createPermissions, PermissionsProvider } from "@/hooks/use-permissions";
import {
  appearanceQueryKey,
  checkoutFieldsQueryKey,
  storeMenusQueryKey,
  storefrontSectionsQueryKey,
} from "@/hooks/use-website-design";
import { Permission } from "@/lib/permissions";
import { STOREFRONT_SECTION_TYPE, type StoreAppearance, type StoreMenu, type StorefrontSection } from "@ordexe/shared/types/storefront";
import { StoreDesignProvider } from "./store-design-context";
import { WEBSITE_PAGES } from "./website-pages";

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

const appearance = { name: "Shapla", brandColor: "#112233", showCategories: true } as StoreAppearance;

const count = (html: string, needle: string) => html.split(needle).length - 1;

// Reading all four pages, and changing them: what the API gives an admin, and what it gives anyone who may only look.
const READS: Permission[] = WEBSITE_PAGES.map((page) => page.read);
const CHANGES: Permission[] = [
  Permission.DESIGN_SECTIONS_UPDATE,
  Permission.DESIGN_MENUS_UPDATE,
  Permission.DESIGN_CHECKOUT_FIELDS_UPDATE,
  Permission.DESIGN_APPEARANCE_UPDATE,
];

/** One website page, the real route component, as a member holding exactly these permissions gets it, with the data already in the cache. */
function pageFor(Page: ComponentType, granted: Permission[]) {
  const client = new QueryClient();
  client.setQueryData(storefrontSectionsQueryKey(STORE), sections);
  client.setQueryData(storeMenusQueryKey(STORE), menus);
  client.setQueryData(checkoutFieldsQueryKey(STORE), []);
  client.setQueryData(appearanceQueryKey(STORE), appearance);
  const design = createElement(StoreDesignProvider, { storePublicId: STORE }, createElement(Page));
  const permissions = createElement(PermissionsProvider, { value: createPermissions(granted) }, design);
  return renderToStaticMarkup(createElement(QueryClientProvider, { client }, permissions));
}

describe("the website pages for someone who may only look", () => {
  it("storefront: says view only, shows every kind of section, with no Add, reorder, delete or image controls", () => {
    const html = pageFor(StorefrontPage, READS);

    expect(html).toContain("View only");
    expect(html).toContain('<fieldset disabled=""');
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
    const html = pageFor(MenuPage, READS);

    expect(html).toContain("View only");
    expect(html).toContain("FAQ");
    expect(html).toContain("Contact");
    expect(html).not.toContain("Add menu link");
    expect(html).not.toContain('title="Move up"');
    expect(html).not.toContain('title="Delete menu item"');
  });

  it("checkout: says there are no fields, and offers neither to set them up nor to restore them", () => {
    const html = pageFor(CheckoutPage, READS);

    expect(html).toContain("View only");
    expect(html).toContain("No checkout fields configured");
    expect(html).not.toContain("Initialize default fields");
    expect(html).not.toContain("Restore defaults");
  });

  it("appearance: shows the settings, disabled, with no Save", () => {
    const html = pageFor(AppearancePage, READS);

    expect(html).toContain("View only");
    expect(html).toContain('<fieldset disabled=""');
    expect(html).not.toContain("Save Appearance Settings");
    expect(html).not.toContain("Access Denied");
  });
});

describe("the website pages for someone who may change them", () => {
  const granted = [...READS, ...CHANGES];

  it("storefront: every kind of section has its reorder and delete, and Add is there", () => {
    const html = pageFor(StorefrontPage, granted);

    expect(html).not.toContain("View only");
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
    const html = pageFor(MenuPage, granted);

    expect(html).toContain("Add menu link");
    expect(html).toContain('title="Move up"');
    expect(html).toContain('title="Delete menu item"');
  });

  it("checkout: can set up the default fields", () => {
    expect(pageFor(CheckoutPage, granted)).toContain("Initialize default fields");
  });

  it("appearance: can save", () => {
    expect(pageFor(AppearancePage, granted)).toContain("Save Appearance Settings");
  });
});

describe("which permission opens each website page", () => {
  const pages: Record<string, ComponentType> = {
    storefront: StorefrontPage,
    checkout: CheckoutPage,
    appearance: AppearancePage,
    menu: MenuPage,
  };

  it.each(WEBSITE_PAGES)("$segment opens with its own read permission, the one its tab and sidebar link ask for", (page) => {
    const html = pageFor(pages[page.segment]!, [page.read]);

    expect(html).not.toContain("Access Denied");
  });

  it.each(WEBSITE_PAGES)("$segment is closed to a member who may read only the other pages", (page) => {
    const others = WEBSITE_PAGES.filter((other) => other.segment !== page.segment).map((other) => other.read);
    const html = pageFor(pages[page.segment]!, others);

    expect(html).toContain("Access Denied");
  });
});
