import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { describe, expect, it, vi } from "vitest";
import { createPermissions, PermissionsProvider } from "@/hooks/use-permissions";
import { customersKeys } from "@/hooks/use-customers";
import { Permission } from "@/lib/permissions";
import type { Customer } from "@ordexe/shared/types/customer";
import { CustomerDetailView } from "./CustomerDetailView";

vi.mock("next/navigation", () => ({ useRouter: () => ({ replace: () => {}, push: () => {}, back: () => {} }) }));

const STORE = "store-public-id";
const CUSTOMER = "customer-1";

const customer = {
  publicId: CUSTOMER,
  name: "Rina Akter",
  phone: "+8801712345678",
  email: "rina@example.com",
  totalOrders: 0,
  totalSpent: 0,
  lastOrderDate: null,
  tags: [],
} as unknown as Customer;

/** A customer's page as a member holding exactly these permissions gets it. */
function pageFor(granted: Permission[]) {
  const client = new QueryClient();
  client.setQueryData(customersKeys.detail(STORE, CUSTOMER), customer);
  const page = createElement(CustomerDetailView, { storePublicId: STORE, customerPublicId: CUSTOMER });
  const permissions = createElement(PermissionsProvider, { value: createPermissions(granted) }, page);
  return renderToStaticMarkup(createElement(QueryClientProvider, { client }, permissions));
}

describe("CustomerDetailView", () => {
  it("shows a member who may only read customers the customer, with no Edit, Delete or Create order", () => {
    const html = pageFor([Permission.CUSTOMERS_READ]);

    expect(html).toContain("Rina Akter");
    expect(html).not.toContain("Edit");
    expect(html).not.toContain("Delete");
    expect(html).not.toContain("Create order");
  });

  it("shows Edit to a member who may update customers, and nothing else extra", () => {
    const html = pageFor([Permission.CUSTOMERS_READ, Permission.CUSTOMERS_UPDATE]);

    expect(html).toContain("Edit");
    expect(html).not.toContain("Delete");
  });

  it("shows Delete only to a member who may delete customers: staff may update them, not delete", () => {
    expect(pageFor([Permission.CUSTOMERS_READ, Permission.CUSTOMERS_UPDATE])).not.toContain("Delete");
    expect(pageFor([Permission.CUSTOMERS_READ, Permission.CUSTOMERS_DELETE])).toContain("Delete");
  });

  it("shows Create order only to a member who may create orders", () => {
    expect(pageFor([Permission.CUSTOMERS_READ])).not.toContain("Create order");
    expect(pageFor([Permission.CUSTOMERS_READ, Permission.ORDERS_CREATE])).toContain("Create order");
  });
});
