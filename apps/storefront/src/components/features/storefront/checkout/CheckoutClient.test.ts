import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { ApiError } from "@ordexe/shared/lib/https";
import type { CartItem } from "@/store/use-cart-store";

// The bag and what the server says about it are stood in for, and so is the
// form (it is shared with the dashboard, and tested where it lives): this
// checks when the shopper gets it.
vi.hoisted(() => vi.stubGlobal("localStorage", undefined));
const state = vi.hoisted(() => ({
  items: [] as CartItem[],
  check: { isChecking: false, gone: [] as CartItem[] },
  /** What the page asked the order hook to do when an order fails. */
  order: undefined as undefined | { onError: (error: unknown) => void },
  /** What the page asked the bag check for. */
  askedWith: undefined as unknown,
}));
// A server render never runs effects; here they run at once, so what the page does after it draws can be seen.
vi.mock("react", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  useEffect: (effect: () => void) => {
    effect();
  },
}));
const router = vi.hoisted(() => ({ push: vi.fn(), replace: vi.fn() }));
vi.mock("next/navigation", () => ({ useRouter: () => router }));
vi.mock("@ordexe/shared/storefront-api/hooks", () => ({
  usePublicLanding: () => ({ store: { meta: {} }, brandColor: "#0f766e", isLoading: false }),
  usePlaceCheckoutOrder: (_slug: string, options: NonNullable<typeof state.order>) => {
    state.order = options;
    return { mutate: () => {}, isPending: false };
  },
  bagQueryKey: (slug: string) => ["bag", slug],
}));
vi.mock("@/store/use-cart-store", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  useCartHydrated: () => true,
  useStoreCartItems: () => state.items,
  useCartStore: (select: (state: unknown) => unknown) => select({ clearCart: () => {} }),
}));
vi.mock("sonner", () => ({ toast: { error: vi.fn(), success: vi.fn() } }));
vi.mock("@/store/use-bag-check", () => ({
  useBagCheck: (_slug: string, options?: unknown) => {
    state.askedWith = options;
    return state.check;
  },
}));
vi.mock("@/lib/remembered-customer", () => ({
  forgetRememberedCustomer: () => {},
  loadRememberedCustomer: () => null,
  saveRememberedCustomer: () => {},
  useRememberedCustomer: () => null,
  loadCheckoutDraft: () => undefined,
  saveCheckoutDraft: () => {},
  clearCheckoutDraft: () => {},
}));
vi.mock("@/components/features/storefront/shared/StorefrontBaseProvider", () => ({
  useStorefrontPath: () => (path = "/") => path,
}));
vi.mock("@ordexe/commerce/checkout/CheckoutForm", () => ({
  CheckoutForm: () => "THE FORM",
  CheckoutSkeleton: () => "THE SKELETON",
}));

const { CheckoutClient } = await import("./CheckoutClient");
const { toast } = await import("sonner");

const handbag: CartItem = { productId: "handbag", name: "Leather Handbag", price: 1200, quantity: 1, storeSlug: "shapla" };
const scarf: CartItem = { productId: "scarf", name: "Printed Silk Scarf", price: 400, quantity: 1, storeSlug: "shapla" };

const queries = new QueryClient();
const page = () =>
  renderToStaticMarkup(
    createElement(QueryClientProvider, { client: queries }, createElement(CheckoutClient, { storeSlug: "shapla" })),
  );

beforeEach(() => {
  state.items = [handbag, scarf];
  state.check = { isChecking: false, gone: [] };
  vi.mocked(toast.error).mockClear();
  router.replace.mockClear();
});

describe("the checkout page", () => {
  it("gives the shopper the form once the bag is checked and the store sells every line", () => {
    expect(page()).toBe("THE FORM");
  });

  it("checks the bag with the real quantities, the quote the form asks for, so the two share one request", () => {
    page();

    expect(state.askedWith).toEqual({ withQuantities: true });
  });

  it("holds the form back while the bag is being checked", () => {
    state.check = { isChecking: true, gone: [] };

    expect(page()).toBe("THE SKELETON");
  });

  it("never gives the form to a bag with a line the store can't sell, only the loading skeleton", () => {
    state.check = { isChecking: false, gone: [handbag] };

    expect(page()).toBe("THE SKELETON");
  });

  it("sends the shopper to the bag, where the line is flagged and can be removed", () => {
    state.check = { isChecking: false, gone: [handbag] };

    page();

    expect(router.replace).toHaveBeenCalledWith("/cart");
  });

  it("leaves the shopper on checkout when nothing in the bag is gone", () => {
    page();

    expect(router.replace).not.toHaveBeenCalled();
  });

  it("says there is nothing to check out when the bag is empty", () => {
    state.items = [];

    expect(page()).toContain("No Items to Checkout");
  });
});

describe("when placing the order fails", () => {
  const fails = (error: ApiError) => {
    page();
    const invalidate = vi.spyOn(queries, "invalidateQueries");
    state.order!.onError(error);
    return invalidate;
  };

  it("does not show the API's message for a product that went away since the bag was checked, and has the bag checked again", () => {
    const invalidate = fails(new ApiError({ message: "Product not available or sold out (ID: 01a22c9b)", code: "PRODUCT_UNAVAILABLE" }, 400));

    expect(toast.error).toHaveBeenCalledWith("An item in your bag is no longer available.");
    expect(invalidate).toHaveBeenCalledWith({ queryKey: ["bag", "shapla"] });
  });

  it("shows the API's message for anything else", () => {
    fails(new ApiError({ message: "Only 3 left.", code: "BAD_REQUEST" }, 400));

    expect(toast.error).toHaveBeenCalledWith("Only 3 left.");
  });
});
