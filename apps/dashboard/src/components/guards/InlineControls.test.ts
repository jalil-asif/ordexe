import { createElement, type ReactElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { describe, expect, it, vi } from "vitest";
import { CategoriesTable } from "@/components/features/categories/CategoriesTable";
import { CustomersTable } from "@/components/features/customers/CustomersTable";
import { DeliveryOptionsTable } from "@/components/features/delivery-options/DeliveryOptionsTable";
import { OrdersTable } from "@/components/features/orders/OrdersTable";
import { ProductsTable } from "@/components/features/products/ProductsTable";
import { createPermissions, PermissionsProvider } from "@/hooks/use-permissions";
import { Permission } from "@/lib/permissions";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ replace: () => {}, push: () => {}, back: () => {} }),
}));

const STORE = "store-public-id";
const noop = () => {};

// One row of each list, with just what the table draws.
const product = { id: 1, publicId: "p1", name: "Leather bag", slug: "leather-bag", price: "1200", stock: 5, isSoldOut: false, isVisible: true, categories: [], images: [], variants: [] };
const category = { id: 1, publicId: "c1", name: "Bags", slug: "bags", description: "", image: null, isActive: true };
const option = { id: 1, name: "Inside Dhaka", price: "60", type: "delivery", isActive: true, instructions: "" };
const customer = { id: 1, publicId: "cu1", name: "Rina", phone: "+8801712345678", email: "rina@example.com", totalOrders: 2, totalSpent: 500, lastOrderDate: null };
const lockedOrder = { id: 2, publicId: "o2", orderNumber: "ORD-1002", customerName: "Sana", total: 300, status: "pending", createdAt: "2026-12-06T00:00:00.000Z", items: [], locked: true, note: null, deliveryOptionName: null };
const order = { id: 1, publicId: "o1", orderNumber: "ORD-1001", customerName: "Rina", total: 500, status: "pending", createdAt: "2026-12-06T00:00:00.000Z", items: [], locked: false, note: "Call before delivery", deliveryOptionName: "Inside Dhaka" };

/** A table as a member holding exactly these permissions gets it. */
function seenBy(granted: Permission[], table: ReactElement) {
  const permissions = createElement(PermissionsProvider, { value: createPermissions(granted) }, table);
  return renderToStaticMarkup(createElement(QueryClientProvider, { client: new QueryClient() }, permissions));
}

/** How many columns the desktop table draws. */
const columns = (html: string) => (html.match(/<th[\s>]/g) ?? []).length;
/** Every row has a cell under every column (a cell may span several), or the table is out of line. */
const alignedFor = (html: string, rows: number) => {
  const spanned = (html.match(/<td[^>]*>/g) ?? []).reduce((sum, tag) => sum + Number(/colspan="(\d+)"/i.exec(tag)?.[1] ?? 1), 0);
  return spanned === columns(html) * rows;
};

/** The opening tag of the switch (or button) with this label. */
const tagOf = (html: string, label: string) => html.match(new RegExp(`<button[^>]*aria-label="${label}"[^>]*>`))?.[0] ?? "";

describe("the switches and menus that change something in a list", () => {
  it("products: the sold-out switch works for a member who may update products, and is locked for one who may not", () => {
    const table = () =>
      createElement(ProductsTable, { storePublicId: STORE, products: [product] as never, isLoading: false, onEdit: noop, onDelete: noop });

    expect(tagOf(seenBy([Permission.PRODUCTS_READ, Permission.PRODUCTS_UPDATE], table()), "Mark Leather bag as sold out")).not.toContain('disabled=""');
    expect(tagOf(seenBy([Permission.PRODUCTS_READ], table()), "Mark Leather bag as sold out")).toContain('disabled=""');
  });

  it("categories: the active switch works for a member who may update categories, and is locked for one who may not", () => {
    const table = () =>
      createElement(CategoriesTable, { storePublicId: STORE, categories: [category] as never, isLoading: false, onEdit: noop, onDelete: noop });

    expect(tagOf(seenBy([Permission.CATEGORIES_READ, Permission.CATEGORIES_UPDATE], table()), "Toggle active status for Bags")).not.toContain('disabled=""');
    expect(tagOf(seenBy([Permission.CATEGORIES_READ], table()), "Toggle active status for Bags")).toContain('disabled=""');
  });

  it("delivery options: a member who may update them has the switch and the edit button; one who may not has neither", () => {
    const table = () =>
      createElement(DeliveryOptionsTable, { storePublicId: STORE, options: [option] as never, isLoading: false, onEdit: noop });
    const switches = (html: string) => html.match(/<button[^>]*role="switch"[^>]*>/g) ?? [];

    const may = seenBy([Permission.DELIVERY_OPTIONS_READ, Permission.DELIVERY_OPTIONS_UPDATE], table());
    expect(may).toContain("lucide-pencil");
    expect(switches(may).length).toBeGreaterThan(0);
    expect(switches(may).some((tag) => tag.includes('disabled=""'))).toBe(false);

    const may_not = seenBy([Permission.DELIVERY_OPTIONS_READ], table());
    expect(may_not).not.toContain("lucide-pencil");
    expect(switches(may_not).every((tag) => tag.includes('disabled=""'))).toBe(true);
  });

  it("orders: the status menu and the note are for a member who may update orders; anyone else reads them", () => {
    const table = () => createElement(OrdersTable, { storePublicId: STORE, orders: [order] as never, isLoading: false });

    const may = seenBy([Permission.ORDERS_READ, Permission.ORDERS_UPDATE], table());
    expect(may).toContain('aria-haspopup="menu"');
    expect(may).toContain('aria-haspopup="dialog"');

    const may_not = seenBy([Permission.ORDERS_READ], table());
    expect(may_not).toContain("Call before delivery");
    expect(may_not).not.toContain('aria-haspopup="menu"');
    expect(may_not).not.toContain('aria-haspopup="dialog"');
  });
});

describe("picking rows to delete", () => {
  it("orders: only a member who may delete orders can pick them", () => {
    const table = () => createElement(OrdersTable, { storePublicId: STORE, orders: [order] as never, isLoading: false });

    expect(seenBy([Permission.ORDERS_READ, Permission.ORDERS_DELETE], table())).toContain("Select all");
    expect(seenBy([Permission.ORDERS_READ, Permission.ORDERS_UPDATE], table())).not.toContain("Select all");
  });

  it("orders: the picker's column is there for a member who may delete, and for the lock of a locked order, and for no one else", () => {
    const table = (orders: unknown[]) => createElement(OrdersTable, { storePublicId: STORE, orders: orders as never, isLoading: false });
    const reads = [Permission.ORDERS_READ];
    const plain = seenBy(reads, table([order]));
    const mayDelete = seenBy([...reads, Permission.ORDERS_DELETE], table([order]));
    const locked = seenBy(reads, table([order, lockedOrder]));

    expect(columns(mayDelete)).toBe(columns(plain) + 1);
    // A locked order keeps the column: its lock is drawn there.
    expect(columns(locked)).toBe(columns(plain) + 1);
    expect([alignedFor(plain, 1), alignedFor(mayDelete, 1), alignedFor(locked, 2)]).toEqual([true, true, true]);
  });

  it("customers: the picker's column is there only for a member who may delete customers", () => {
    const table = () => createElement(CustomersTable, { storePublicId: STORE, customers: [customer] as never, isLoading: false });
    const reads = [Permission.CUSTOMERS_READ];
    const plain = seenBy(reads, table());
    const mayDelete = seenBy([...reads, Permission.CUSTOMERS_DELETE], table());

    expect(columns(mayDelete)).toBe(columns(plain) + 1);
    expect([alignedFor(plain, 1), alignedFor(mayDelete, 1)]).toEqual([true, true]);
  });

  it("customers: only a member who may delete customers can pick them", () => {
    const table = () => createElement(CustomersTable, { storePublicId: STORE, customers: [customer] as never, isLoading: false });

    expect(seenBy([Permission.CUSTOMERS_READ, Permission.CUSTOMERS_DELETE], table())).toContain("Select all");
    expect(seenBy([Permission.CUSTOMERS_READ, Permission.CUSTOMERS_UPDATE], table())).not.toContain("Select all");
  });
});
