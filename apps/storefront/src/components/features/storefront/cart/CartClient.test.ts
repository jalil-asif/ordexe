import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { formatMoney } from "@ordexe/shared/lib/format";
import type { CartItem } from "@/store/use-cart-store";

// The bag and what the server says about it are stood in for; the page is
// rendered as the shopper sees it. The bag store reads the browser's storage
// when it loads, and this test has none.
vi.hoisted(() => vi.stubGlobal("localStorage", undefined));
const bag = vi.hoisted(() => ({
  items: [] as CartItem[],
  check: { isChecking: false, gone: [] as CartItem[] },
  /** What the page asked the bag check for. */
  askedWith: undefined as unknown,
}));
vi.mock("next/navigation", () => ({ useRouter: () => ({ push: () => {}, replace: () => {} }) }));
vi.mock("@ordexe/shared/storefront-api/hooks", () => ({
  usePublicLanding: () => ({ store: { meta: {} }, brandColor: "#0f766e", currency: "BDT", isLoading: false }),
}));
vi.mock("@/store/use-cart-store", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  useCartHydrated: () => true,
  useStoreCartItems: () => bag.items,
  useCartStore: (select: (state: unknown) => unknown) => select({ updateQuantity: () => {} }),
}));
vi.mock("@/store/use-bag-check", () => ({
  useBagCheck: (_slug: string, options?: unknown) => {
    bag.askedWith = options;
    return bag.check;
  },
}));
vi.mock("@/components/features/storefront/shared/StorefrontBaseProvider", () => ({
  useStorefrontPath: () => (path = "/") => path,
}));
vi.mock("@ordexe/ui/components/media-image", () => ({
  MediaImage: ({ alt }: { alt: string }) => createElement("img", { alt }),
}));

const { CartClient } = await import("./CartClient");

const line = (name: string, price: number, quantity = 1, variantName?: string): CartItem => ({
  productId: name,
  variantId: variantName,
  variantName,
  name,
  price,
  quantity,
  storeSlug: "shapla",
});
const handbag = line("Leather Handbag", 1200);
const wallet = line("Leather Card Wallet", 850, 2);
const scarf = line("Printed Silk Scarf", 400);

const page = () => renderToStaticMarkup(createElement(CartClient, { storeSlug: "shapla" }));
/** The opening tag of the button whose label this is. */
const buttonLabelled = (html: string, label: string) => {
  const start = html.lastIndexOf("<button", html.indexOf(`>${label}<`));
  return html.slice(start, html.indexOf(">", start) + 1);
};
const subtotal = (html: string) => /Subtotal:<\/span><span[^>]*>([^<]+)</.exec(html)?.[1];

beforeEach(() => {
  bag.items = [];
  bag.check = { isChecking: false, gone: [] };
});

describe("the bag page", () => {
  it("shows a line the store can't sell as such: a badge, a Remove button where the quantity controls were, and a banner saying what to do", () => {
    bag.items = [handbag, scarf];
    bag.check = { isChecking: false, gone: [handbag] };

    const html = page();

    expect(html).toContain("1 item is no longer available");
    expect(html).toContain("Remove it from your bag to continue to checkout.");
    expect(html).toContain("No longer available");
    expect(html).toContain('aria-label="Remove Leather Handbag from the bag"');
    expect(html).not.toContain('aria-label="Add one more Leather Handbag"');
    // The line the store still sells is as before.
    expect(html).toContain('aria-label="Add one more Printed Silk Scarf"');
    expect(html.match(/No longer available/g)).toHaveLength(1);
  });

  it("adds up only the lines the store can sell, and blocks checkout until the others are removed, saying why on the button", () => {
    bag.items = [handbag, wallet];
    bag.check = { isChecking: false, gone: [handbag] };

    const html = page();

    expect(subtotal(html)).toBe(formatMoney(850 * 2, "BDT"));
    const button = buttonLabelled(html, "Remove unavailable items to continue");
    expect(button).toContain('disabled=""');
    expect(html).not.toContain("Proceed to Checkout");
  });

  it("tells two sizes of one product apart on the buttons, so Remove goes with the right line", () => {
    const m = line("Cotton T-Shirt", 590, 1, "M");
    const xl = line("Cotton T-Shirt", 590, 1, "XL");
    bag.items = [m, xl];
    bag.check = { isChecking: false, gone: [xl] };

    const html = page();

    expect(html).toContain('aria-label="Remove Cotton T-Shirt (XL) from the bag"');
    expect(html).toContain('aria-label="Remove Cotton T-Shirt (M) from the bag"');
    expect(html).toContain('aria-label="Add one more Cotton T-Shirt (M)"');
    expect(html).not.toContain('aria-label="Add one more Cotton T-Shirt (XL)"');
  });

  it("counts the lines when there are several", () => {
    bag.items = [handbag, wallet, scarf];
    bag.check = { isChecking: false, gone: [handbag, wallet] };

    const html = page();

    expect(html).toContain("2 items are no longer available");
    expect(html).toContain("Remove them from your bag to continue to checkout.");
  });

  it("is an ordinary bag when the store sells everything: no banner, checkout open", () => {
    bag.items = [handbag, scarf];

    const html = page();

    expect(html).not.toContain("no longer available");
    expect(html).not.toContain("No longer available");
    expect(buttonLabelled(html, "Proceed to Checkout")).not.toContain('disabled=""');
    expect(subtotal(html)).toBe(formatMoney(1200 + 400, "BDT"));
  });

  it("checks the bag without quantities, so changing one on this page asks nothing new", () => {
    bag.items = [handbag];

    page();

    expect(bag.askedWith).toBeUndefined();
  });

  it("does not hold checkout back while the bag is being checked: the check is advice, and checkout asks again", () => {
    bag.items = [handbag];
    bag.check = { isChecking: true, gone: [] };

    expect(buttonLabelled(page(), "Proceed to Checkout")).not.toContain('disabled=""');
  });
});
