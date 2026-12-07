import { createElement, type ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import StoreDetailPage from "@/app/(app)/admin/stores/[storeId]/page";
import EditCategoryPage from "@/app/(app)/admin/stores/[storeId]/categories/[categoryId]/page";
import NewCategoryPage from "@/app/(app)/admin/stores/[storeId]/categories/new/page";
import CategoriesPage from "@/app/(app)/admin/stores/[storeId]/categories/page";
import CustomersLayout from "@/app/(app)/admin/stores/[storeId]/customers/layout";
import EditCustomerPage from "@/app/(app)/admin/stores/[storeId]/customers/[customerId]/edit/page";
import NewCustomerPage from "@/app/(app)/admin/stores/[storeId]/customers/new/page";
import DeliveryOptionsPage from "@/app/(app)/admin/stores/[storeId]/delivery-options/page";
import EditDiscountPage from "@/app/(app)/admin/stores/[storeId]/discounts/[discountId]/page";
import NewDiscountPage from "@/app/(app)/admin/stores/[storeId]/discounts/new/page";
import DiscountsPage from "@/app/(app)/admin/stores/[storeId]/discounts/page";
import CsvImportPage from "@/app/(app)/admin/stores/[storeId]/imports/[importId]/page";
import CsvHistoryPage from "@/app/(app)/admin/stores/[storeId]/imports/page";
import EditOrderPage from "@/app/(app)/admin/stores/[storeId]/orders/[orderId]/edit/page";
import OrderDetailPage from "@/app/(app)/admin/stores/[storeId]/orders/[orderId]/page";
import NewOrderPage from "@/app/(app)/admin/stores/[storeId]/orders/new/page";
import OrdersPage from "@/app/(app)/admin/stores/[storeId]/orders/page";
import OrderSummaryPage from "@/app/(app)/admin/stores/[storeId]/orders/summary/page";
import EditProductPage from "@/app/(app)/admin/stores/[storeId]/products/[productId]/page";
import NewProductPage from "@/app/(app)/admin/stores/[storeId]/products/new/page";
import ProductsPage from "@/app/(app)/admin/stores/[storeId]/products/page";
import StoreInvoicePage from "@/app/(app)/admin/stores/[storeId]/settings/billing/invoices/[invoiceId]/page";
import BillingPage from "@/app/(app)/admin/stores/[storeId]/settings/billing/page";
import DomainSettingsPage from "@/app/(app)/admin/stores/[storeId]/settings/domain/page";
import SeoSettingsPage from "@/app/(app)/admin/stores/[storeId]/settings/seo/page";
import GeneralSettingsPage from "@/app/(app)/admin/stores/[storeId]/settings/general/page";
import TeamLayout from "@/app/(app)/admin/stores/[storeId]/settings/team/layout";
import NewTeamInvitePage from "@/app/(app)/admin/stores/[storeId]/settings/team/new/page";
import { AppSidebar } from "@/components/app-sidebar";
import { createPermissions, PermissionsProvider } from "@/hooks/use-permissions";
import { Permission } from "@/lib/permissions";
import { SidebarProvider } from "@ordexe/ui/components/sidebar";
import { TooltipProvider } from "@ordexe/ui/components/tooltip";

// What a page asks for is under test, not its view: each view is a stand-in that shows it was mounted.
vi.mock("@/components/features/dashboard/StoreHeader", () => ({ StoreHeader: () => "THE HEADER" }));
vi.mock("@/components/features/dashboard/StoreDashboard", () => ({ StoreDashboard: () => "THE VIEW" }));
vi.mock("@/components/features/products/ProductsView", () => ({ ProductsView: () => "THE VIEW" }));
vi.mock("@/components/features/products/create/ProductCreateView", () => ({ ProductCreateView: () => "THE VIEW" }));
vi.mock("@/components/features/products/edit/ProductEditView", () => ({ ProductEditView: () => "THE VIEW" }));
vi.mock("@/components/features/categories/CategoriesView", () => ({ CategoriesView: () => "THE VIEW" }));
vi.mock("@/components/features/categories/form/CategoryFormView", () => ({ CategoryFormView: () => "THE VIEW" }));
vi.mock("@/components/features/categories/form/CategoryEditView", () => ({ CategoryEditView: () => "THE VIEW" }));
vi.mock("@/components/features/discounts/DiscountsView", () => ({ DiscountsView: () => "THE VIEW" }));
vi.mock("@/components/features/discounts/form/DiscountFormView", () => ({ DiscountFormView: () => "THE VIEW" }));
vi.mock("@/components/features/discounts/form/DiscountEditView", () => ({ DiscountEditView: () => "THE VIEW" }));
vi.mock("@/components/features/delivery-options/DeliveryOptionsView", () => ({ DeliveryOptionsView: () => "THE VIEW" }));
vi.mock("@/components/features/orders/OrdersView", () => ({ OrdersView: () => "THE VIEW" }));
vi.mock("@/components/features/orders/OrderDetailView", () => ({ OrderDetailView: () => "THE VIEW" }));
vi.mock("@/components/features/orders/form/AdminOrderCreationWrapper", () => ({ AdminOrderCreationWrapper: () => "THE VIEW" }));
vi.mock("@/components/features/orders/form/AdminOrderEditWrapper", () => ({ AdminOrderEditWrapper: () => "THE VIEW" }));
vi.mock("@/components/features/orders/summary/OrderSummaryView", () => ({ OrderSummaryView: () => "THE VIEW" }));
vi.mock("@/components/features/customers/form/CustomerFormView", () => ({ CustomerFormView: () => "THE VIEW" }));
vi.mock("@/components/features/customers/form/CustomerEditWrapper", () => ({ CustomerEditWrapper: () => "THE VIEW" }));
vi.mock("@/components/features/billing/BillingView", () => ({ BillingView: () => "THE VIEW" }));
vi.mock("@/components/features/billing/StoreInvoiceView", () => ({ StoreInvoiceView: () => "THE VIEW" }));
vi.mock("@/components/features/csv/CsvHistoryView", () => ({ CsvHistoryView: () => "THE VIEW" }));
vi.mock("@/components/features/csv/CsvImportView", () => ({ CsvImportView: () => "THE VIEW" }));
vi.mock("@/components/features/domains/DomainSettingsView", () => ({ DomainSettingsView: () => "THE VIEW" }));
vi.mock("@/components/features/seo/SeoSettingsView", () => ({ SeoSettingsView: () => "THE VIEW" }));
vi.mock("@/components/features/stores/settings/SettingsManager", () => ({ SettingsManager: () => "THE VIEW" }));
vi.mock("@/components/features/team/InviteMemberView", () => ({ InviteMemberView: () => "THE VIEW" }));

// The sidebar: its store switcher is not under test, and its groups are drawn as a flat list of links.
vi.mock("next/navigation", () => ({
  useParams: () => ({ storeId: "store-public-id" }),
  usePathname: () => "/",
  useRouter: () => ({ replace: () => {}, push: () => {} }),
}));
vi.mock("@/components/sidebar-brand", () => ({ SidebarBrand: () => null }));
vi.mock("@/components/nav-main", async () => {
  const { createElement } = await import("react");
  type Item = { title: string; url: string; items?: Item[] };
  const link = (item: Item) => createElement("a", { key: item.title, href: item.url }, item.title);
  return {
    NavMain: ({ items }: { items: Item[] }) =>
      createElement("nav", null, items.map((group) => (group.items ? group.items.map(link) : link(group)))),
  };
});

const STORE = "store-public-id";
// The route parameters any of these pages may ask for.
const params = Promise.resolve({
  storeId: STORE,
  invoiceId: "invoice-1",
  importId: "import-1",
  productId: "product-1",
  categoryId: "category-1",
  discountId: "discount-1",
  orderId: "order-1",
  customerId: "customer-1",
});
const children = createElement("p", null, "THE VIEW");

interface Gate {
  name: string;
  /** The one permission that opens it. */
  needs: Permission;
  /** Set when, with `needs` alone, the page is view only: what lets a member change it. */
  changes?: Permission;
  /** The sidebar link to it, if it has one. */
  link?: string;
  element: () => ReactNode | Promise<ReactNode>;
}

// Every route that puts <Access> in front of a view, and what it takes to open it.
const gates: Gate[] = [
  { name: "the store's figures", needs: Permission.ORDERS_READ, element: () => StoreDetailPage({ params }) },
  { name: "products", needs: Permission.PRODUCTS_READ, link: "/products", element: () => ProductsPage({ params }) },
  { name: "a new product", needs: Permission.PRODUCTS_CREATE, element: () => NewProductPage({ params }) },
  { name: "a product", needs: Permission.PRODUCTS_READ, changes: Permission.PRODUCTS_UPDATE, element: () => EditProductPage({ params }) },
  { name: "categories", needs: Permission.CATEGORIES_READ, link: "/categories", element: () => CategoriesPage({ params }) },
  { name: "a new category", needs: Permission.CATEGORIES_CREATE, element: () => NewCategoryPage({ params }) },
  { name: "a category", needs: Permission.CATEGORIES_READ, changes: Permission.CATEGORIES_UPDATE, element: () => EditCategoryPage({ params }) },
  { name: "discounts", needs: Permission.DISCOUNTS_READ, link: "/discounts", element: () => DiscountsPage({ params }) },
  { name: "a new discount", needs: Permission.DISCOUNTS_CREATE, element: () => NewDiscountPage({ params }) },
  { name: "a discount", needs: Permission.DISCOUNTS_READ, changes: Permission.DISCOUNTS_UPDATE, element: () => EditDiscountPage({ params }) },
  { name: "delivery options", needs: Permission.DELIVERY_OPTIONS_READ, link: "/delivery-options", element: () => DeliveryOptionsPage({ params }) },
  { name: "orders", needs: Permission.ORDERS_READ, link: "/orders", element: () => OrdersPage({ params }) },
  { name: "a new order", needs: Permission.ORDERS_CREATE, element: () => NewOrderPage({ params, searchParams: Promise.resolve({}) }) },
  { name: "an order", needs: Permission.ORDERS_READ, element: () => OrderDetailPage({ params }) },
  // The order form is the shared checkout form: it opens for who may change orders, with no view-only mode.
  { name: "editing an order", needs: Permission.ORDERS_UPDATE, element: () => EditOrderPage({ params }) },
  { name: "the order summary", needs: Permission.ORDERS_READ, link: "/orders/summary", element: () => OrderSummaryPage({ params }) },
  { name: "customers", needs: Permission.CUSTOMERS_READ, link: "/customers", element: () => CustomersLayout({ children }) },
  { name: "a new customer", needs: Permission.CUSTOMERS_CREATE, element: () => NewCustomerPage({ params }) },
  { name: "a customer", needs: Permission.CUSTOMERS_READ, changes: Permission.CUSTOMERS_UPDATE, element: () => EditCustomerPage({ params }) },
  { name: "billing", needs: Permission.BILLING_READ, link: "/settings/billing", element: () => BillingPage({ params }) },
  { name: "an invoice", needs: Permission.BILLING_READ, element: () => StoreInvoicePage({ params }) },
  { name: "imports and exports", needs: Permission.CSV_IMPORT, element: () => CsvHistoryPage({ params }) },
  { name: "an import", needs: Permission.CSV_IMPORT, element: () => CsvImportPage({ params }) },
  { name: "domain", needs: Permission.STORES_UPDATE, link: "/settings/domain", element: () => DomainSettingsPage({ params }) },
  { name: "SEO", needs: Permission.STORES_UPDATE, link: "/settings/seo", element: () => SeoSettingsPage({ params }) },
  { name: "general settings", needs: Permission.STORES_UPDATE, link: "/settings/general", element: () => GeneralSettingsPage({ params }) },
  { name: "invite a member", needs: Permission.INVITES_CREATE, element: () => NewTeamInvitePage({ params }) },
  { name: "the team", needs: Permission.MEMBERS_READ, link: "/settings/team", element: () => TeamLayout({ children }) },
];

/** A route as a member holding exactly these permissions gets it. */
async function openedBy(granted: Permission[], element: Gate["element"]) {
  const permissions = createElement(PermissionsProvider, { value: createPermissions(granted) }, await element());
  return renderToStaticMarkup(permissions);
}

/** The sidebar as a member holding exactly these permissions gets it. */
function sidebarFor(granted: Permission[]) {
  const sidebar = createElement(TooltipProvider, null, createElement(SidebarProvider, null, createElement(AppSidebar)));
  return renderToStaticMarkup(createElement(PermissionsProvider, { value: createPermissions(granted) }, sidebar));
}

describe("the routes that ask for a permission", () => {
  it.each(gates)("$name opens for a member who has $needs", async ({ needs, element }) => {
    const html = await openedBy([needs], element);

    expect(html).toContain("THE VIEW");
    expect(html).not.toContain("Access Denied");
  });

  it.each(gates)("$name is closed to a member who has not, and its view is not even mounted", async ({ element }) => {
    // A permission nobody needs here: the view must not run, or its hooks would ask the API for what they may not see.
    const html = await openedBy([Permission.TAGS_READ], element);

    expect(html).toContain("Access Denied");
    expect(html).not.toContain("THE VIEW");
  });

  it.each(gates.filter((gate) => gate.changes))(
    "$name is view only for a member who may read it but not change it",
    async ({ needs, element }) => {
      const html = await openedBy([needs], element);

      expect(html).toContain("View only");
      expect(html).toContain('<fieldset disabled=""');
      expect(html).toContain("THE VIEW");
    },
  );

  it.each(gates.filter((gate) => gate.changes))(
    "$name can be changed by a member who has $changes: no note, nothing disabled",
    async ({ needs, changes, element }) => {
      const html = await openedBy([needs, changes!], element);

      expect(html).toContain("THE VIEW");
      expect(html).not.toContain("View only");
      expect(html).not.toContain("<fieldset");
    },
  );
});

describe("the sidebar links to those routes", () => {
  it.each(gates.filter((gate) => gate.link))(
    "the link to $name shows for a member who has $needs, the permission its page asks, and for no one else",
    ({ needs, link }) => {
      const href = `href="/admin/stores/${STORE}${link}"`;

      expect(sidebarFor([needs])).toContain(href);
      expect(sidebarFor([Permission.TAGS_READ])).not.toContain(href);
    },
  );
});
