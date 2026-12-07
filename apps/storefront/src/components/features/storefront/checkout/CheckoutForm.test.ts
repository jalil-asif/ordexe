import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { formatMoney } from "@ordexe/shared/lib/format";
import type { CartQuote } from "@ordexe/shared/types/storefront";

// The form is shared with the dashboard and lives in @ordexe/commerce; what it
// does with the server's quote is checked here, with the data hooks stood in for.
const server = vi.hoisted(() => ({ quote: undefined as unknown }));
vi.mock("@ordexe/shared/storefront-api/hooks", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  usePublicLanding: () => ({ brandColor: "#0f766e", currency: "BDT", isLoading: false }),
  usePublicCheckoutConfig: () => ({ fieldsConfig: [], isLoading: false }),
  usePublicDeliveryOptions: () => ({ data: [], isLoading: false }),
  useCartQuote: () => ({ data: server.quote }),
  useValidateDiscountCode: () => ({ mutate: () => {}, isPending: false }),
}));

const { CheckoutForm } = await import("@ordexe/commerce/checkout/CheckoutForm");

const quote = (over: Partial<CartQuote> = {}): CartQuote => ({ subtotal: 6000, discount: null, unavailable: [], ...over });
const bag = [{ productId: "bag", name: "Leather Handbag", price: 6000, quantity: 1 }];

const form = (items = bag, extra: Record<string, unknown> = {}) =>
  renderToStaticMarkup(
    createElement(
      QueryClientProvider,
      { client: new QueryClient() },
      createElement(CheckoutForm, { storeSlug: "shapla", items, submitLabel: "Place Order", submitIcon: null, isSubmitting: false, onSubmit: () => {}, ...extra } as never),
    ),
  );
const money = (amount: number) => formatMoney(amount, "BDT");

beforeEach(() => {
  server.quote = undefined;
});

describe("checkout, from the server's quote", () => {
  it("shows the automatic discount in the summary and takes it off the total, with no 'applied' box for a code the shopper never typed", () => {
    server.quote = quote({ discount: { code: null, title: "300 off 6,000", amount: 300, isFreeDelivery: false } });

    const html = form();

    expect(html).toContain("Discount (300 off 6,000):");
    expect(html).toContain(`-${money(300)}`);
    expect(html).toContain(money(5700));
    expect(html).not.toContain("applied!");
  });

  it("shows no discount line when none applies", () => {
    server.quote = quote();

    expect(form()).not.toContain("Discount (");
  });

  it("prices the bag at the catalog's prices, not the ones saved in the bag", () => {
    server.quote = quote({ subtotal: 6500 });

    const html = form();

    expect(/Subtotal:<\/span><span[^>]*>([^<]+)</.exec(html)?.[1]).toBe(money(6500));
    expect(html).toContain(money(6500));
  });

  it("says in the code box what is wrong with a line, when the server could not price the bag", () => {
    server.quote = quote({ subtotal: 0, message: "Please order at least 3 of Leather Handbag" });

    const html = form();

    expect(html).toContain("Please order at least 3 of Leather Handbag");
    // The bag's own prices stand in.
    expect(/Subtotal:<\/span><span[^>]*>([^<]+)</.exec(html)?.[1]).toBe(money(6000));
  });
});

describe("checkout, for a line the store can't sell (the dashboard's order form, which has no bag to flag it)", () => {
  const FLAG = "Not available in the store";
  const sizes = [
    { productId: "shirt", variantId: "m", name: "Cotton T-Shirt", variantName: "M", price: 590, quantity: 1 },
    { productId: "shirt", variantId: "xl", name: "Cotton T-Shirt", variantName: "XL", price: 590, quantity: 1 },
  ];

  it("flags that line in the summary, where the lines are, and no other: not in the code box above", () => {
    server.quote = quote({ subtotal: 0, unavailable: [{ productId: "shirt", variantId: "xl" }] });

    const html = form(sizes, { alwaysShowItems: true });

    expect(html.match(new RegExp(FLAG, "g"))).toHaveLength(1);
    expect(html.indexOf(FLAG)).toBeGreaterThan(html.indexOf(">XL<"));
    expect(html.indexOf(FLAG)).toBeGreaterThan(html.indexOf("Summary ("));
    expect(html.indexOf(FLAG)).toBeLessThan(html.indexOf("Total Payable"));
  });

  it("flags nothing when the store can sell every line", () => {
    server.quote = quote({ subtotal: 1180 });

    expect(form(sizes, { alwaysShowItems: true })).not.toContain(FLAG);
  });
});

