import { createElement, type ReactElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { describe, expect, it, vi } from "vitest";
import { CategoryFormHeader } from "@/components/features/categories/form/CategoryFormHeader";
import { CustomerFormView } from "@/components/features/customers/form/CustomerFormView";
import { DiscountFormHeader } from "@/components/features/discounts/form/DiscountFormHeader";
import { ProductEditHeader } from "@/components/features/products/edit/ProductEditHeader";
import { createPermissions, PermissionsProvider } from "@/hooks/use-permissions";
import { Permission } from "@/lib/permissions";
import type { Customer } from "@ordexe/shared/types/customer";
import { Access } from "./Access";

vi.mock("next/navigation", () => ({ useRouter: () => ({ replace: () => {}, push: () => {}, back: () => {} }) }));

const STORE = "store-public-id";

// The edit forms' headers, and the label of the way back that each one must keep working.
const headers: { name: string; back: string; read: Permission; edit: Permission; header: ReactElement }[] = [
  {
    name: "a product",
    back: "Back to products",
    read: Permission.PRODUCTS_READ,
    edit: Permission.PRODUCTS_UPDATE,
    header: createElement(ProductEditHeader, { storePublicId: STORE }),
  },
  {
    name: "a category",
    back: "Back to categories",
    read: Permission.CATEGORIES_READ,
    edit: Permission.CATEGORIES_UPDATE,
    header: createElement(CategoryFormHeader, { storePublicId: STORE, isEditing: true }),
  },
  {
    name: "a discount",
    back: "Back to discounts",
    read: Permission.DISCOUNTS_READ,
    edit: Permission.DISCOUNTS_UPDATE,
    header: createElement(DiscountFormHeader, { storePublicId: STORE }),
  },
  {
    name: "a customer",
    back: "Back",
    read: Permission.CUSTOMERS_READ,
    edit: Permission.CUSTOMERS_UPDATE,
    header: createElement(CustomerFormView, {
      storePublicId: STORE,
      initialData: { publicId: "customer-1", name: "Rina", tags: [] } as unknown as Customer,
    }),
  },
];

/** The header on a page its member may read, and may change if they hold `edit` too. */
function onPage(read: Permission, edit: Permission, granted: Permission[], header: ReactElement) {
  const page = createElement(Access, { read, edit }, header);
  const permissions = createElement(PermissionsProvider, { value: createPermissions(granted) }, page);
  return renderToStaticMarkup(createElement(QueryClientProvider, { client: new QueryClient() }, permissions));
}

describe("the headers of the edit forms", () => {
  it.each(headers)("$name: view only has no Save", ({ read, edit, header }) => {
    const html = onPage(read, edit, [read], header);

    expect(html).toContain("View only");
    expect(html).not.toContain('type="submit"');
  });

  it.each(headers)("$name: view only keeps its way back a link, which a disabled form cannot lock", ({ back, read, edit, header }) => {
    const html = onPage(read, edit, [read], header);

    // A button inside a disabled fieldset is dead; a link is not.
    expect(html).toMatch(new RegExp(`<a\\b[^>]*aria-label="${back}"`));
  });

  it.each(headers)("$name: has its Save for a member who may change it", ({ read, edit, header }) => {
    const html = onPage(read, edit, [read, edit], header);

    expect(html).toContain('type="submit"');
    expect(html).not.toContain("View only");
  });
});
