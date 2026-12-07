import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { createPermissions, PermissionsProvider } from "@/hooks/use-permissions";
import { Permission } from "@/lib/permissions";
import { SidebarProvider } from "@ordexe/ui/components/sidebar";
import { TooltipProvider } from "@ordexe/ui/components/tooltip";
import { AppSidebar } from "./app-sidebar";

vi.mock("next/navigation", () => ({
  useParams: () => ({ storeId: "store-public-id" }),
  usePathname: () => "/admin/stores/store-public-id",
  useRouter: () => ({ replace: () => {}, push: () => {} }),
}));
// The store switcher loads the store and its billing; it is not what is under test.
vi.mock("@/components/sidebar-brand", () => ({ SidebarBrand: () => null }));
// The groups as plain headings and links, open or closed: which links there are, and where to, is what is under test.
vi.mock("@/components/nav-main", async () => {
  const { createElement } = await import("react");
  type Item = { title: string; url: string; items?: Item[] };
  const link = (item: Item) => createElement("a", { key: item.title, href: item.url }, item.title);
  return {
    NavMain: ({ items, label }: { items: Item[]; label?: string }) =>
      createElement(
        "nav",
        null,
        label && createElement("h2", null, label),
        items.map((group) =>
          group.items
            ? createElement("section", { key: group.title }, createElement("h3", null, group.title), group.items.map(link))
            : link(group),
        ),
      ),
  };
});

const BASE = "/admin/stores/store-public-id";

/** The sidebar as a member holding exactly these permissions gets it. */
function sidebarFor(granted: Permission[]) {
  const sidebar = createElement(TooltipProvider, null, createElement(SidebarProvider, null, createElement(AppSidebar)));
  return renderToStaticMarkup(createElement(PermissionsProvider, { value: createPermissions(granted) }, sidebar));
}

const has = (html: string, path: string) => html.includes(`href="${BASE}${path}"`);

describe("AppSidebar", () => {
  it("shows a link only to a member who may open its page", () => {
    const html = sidebarFor([Permission.ORDERS_READ, Permission.PRODUCTS_READ, Permission.CUSTOMERS_READ, Permission.MEMBERS_READ, Permission.DESIGN_MENUS_READ]);

    expect(has(html, "/orders")).toBe(true);
    expect(has(html, "/products")).toBe(true);
    expect(has(html, "/customers")).toBe(true);
    expect(has(html, "/settings/team")).toBe(true);
    expect(has(html, "/website/menu")).toBe(true);
    // Each of these asks for a permission they do not have.
    expect(has(html, "/categories")).toBe(false);
    expect(has(html, "/discounts")).toBe(false);
    expect(has(html, "/delivery-options")).toBe(false);
    expect(has(html, "/settings/general")).toBe(false);
    expect(has(html, "/settings/domain")).toBe(false);
    expect(has(html, "/settings/seo")).toBe(false);
    expect(has(html, "/settings/billing")).toBe(false);
    expect(has(html, "/website/storefront")).toBe(false);
    expect(has(html, "/website/appearance")).toBe(false);
  });

  it("follows the permission, not the role: a member who may update the store gets General, Domain and SEO", () => {
    const html = sidebarFor([Permission.STORES_UPDATE]);

    expect(has(html, "/settings/general")).toBe(true);
    expect(has(html, "/settings/domain")).toBe(true);
    expect(has(html, "/settings/seo")).toBe(true);
  });

  it("drops a group whose links are all closed, with its heading", () => {
    const html = sidebarFor([Permission.ORDERS_READ]);

    expect(has(html, "/orders")).toBe(true);
    // Customers is a link of its own, not a group: it goes the same way.
    expect(has(html, "/customers")).toBe(false);
    expect(html).not.toContain("Products");
    expect(html).not.toContain("Settings");
    expect(html).not.toContain("Sales Channels");
    expect(html).not.toContain("Website");
  });

  it("keeps the Dashboard link for everyone", () => {
    expect(has(sidebarFor([]), "")).toBe(true);
  });
});
