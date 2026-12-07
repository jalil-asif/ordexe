import { hashKey } from "@tanstack/react-query";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { cartQuoteKey } from "@ordexe/shared/storefront-api/hooks";
import type { CartItem } from "./use-cart-store";

// The bag, and what the server says about it, are stood in for: the hook is
// plain functions around them, so it is called directly.
type Asked = { payload: unknown; enabled: boolean };
const state = vi.hoisted(() => ({
  items: [] as CartItem[],
  availability: [] as Asked[],
  quote: [] as Asked[],
  answer: { data: undefined as unknown, isLoading: false },
}));
vi.mock("./use-cart-store", () => ({ useStoreCartItems: () => state.items }));
vi.mock("@ordexe/shared/storefront-api/hooks", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  useAvailability: (_slug: string, payload: unknown, options: { enabled: boolean }) => {
    state.availability.push({ payload, enabled: options.enabled });
    return state.answer;
  },
  useCartQuote: (_slug: string, payload: unknown, options: { enabled: boolean }) => {
    state.quote.push({ payload, enabled: options.enabled });
    return state.answer;
  },
}));

const { useBagCheck } = await import("./use-bag-check");

const item = (productId: string, quantity = 1, variantId?: string): CartItem => ({
  productId,
  variantId,
  name: productId,
  price: 100,
  quantity,
  storeSlug: "shapla",
});
const hashed = (payload: unknown) => hashKey(cartQuoteKey("shapla", payload as never));

/** The quote the checkout form asks for before a code is applied (see CheckoutForm's `quoteItems`). */
const formQuote = (items: CartItem[]) => ({
  code: undefined,
  items: items.map((i) => ({ productId: i.productId, variantId: i.variantId || undefined, quantity: i.quantity, itemId: undefined })),
});

beforeEach(() => {
  state.items = [];
  state.availability = [];
  state.quote = [];
  state.answer = { data: undefined, isLoading: false };
});

describe("checking the bag on the bag page", () => {
  it("asks only which lines are gone: the lines, no quantities, no prices", () => {
    state.items = [item("bag", 3), item("shirt", 1, "variant-m")];

    useBagCheck("shapla");

    expect(state.availability[0]).toEqual({
      payload: [{ productId: "bag", variantId: undefined }, { productId: "shirt", variantId: "variant-m" }],
      enabled: true,
    });
    expect(state.quote[0]!.enabled).toBe(false);
  });

  it("asks the same thing whatever the quantities, so changing one asks nothing new", () => {
    state.items = [item("bag", 1)];
    useBagCheck("shapla");
    state.items = [item("bag", 7)];
    useBagCheck("shapla");

    expect(hashKey(["a", state.availability[0]!.payload])).toBe(hashKey(["a", state.availability[1]!.payload]));
  });

  it("reads an empty variant id as none", () => {
    state.items = [item("mug", 1, "")];

    useBagCheck("shapla");

    expect(hashKey(["a", state.availability[0]!.payload])).toBe(hashKey(["a", [{ productId: "mug" }]]));
  });
});

describe("checking the bag on the checkout page", () => {
  it("asks the checkout form's own quote, so the page and the form share one request", () => {
    // An empty variant id is none, for the form.
    state.items = [item("bag", 2), item("shirt", 1, "variant-m"), item("mug", 3, "")];

    useBagCheck("shapla", { withQuantities: true });

    expect(hashed(state.quote[0]!.payload)).toBe(hashed(formQuote(state.items)));
    expect(state.quote[0]!.enabled).toBe(true);
    expect(state.availability[0]!.enabled).toBe(false);
  });
});

describe("the lines it names", () => {
  it("names the lines of the bag the store can't sell, a line being its product and variant", () => {
    state.items = [item("bag"), item("shirt", 1, "m"), item("shirt", 1, "l"), item("mug")];
    state.answer = { data: { unavailable: [{ productId: "bag" }, { productId: "shirt", variantId: "l" }, { productId: "not-in-the-bag" }] }, isLoading: false };

    const { gone } = useBagCheck("shapla");

    expect(gone.map((line) => `${line.productId}/${line.variantId ?? ""}`)).toEqual(["bag/", "shirt/l"]);
  });

  it("names them from the quote at checkout the same way", () => {
    state.items = [item("bag"), item("mug")];
    state.answer = { data: { unavailable: [{ productId: "mug" }] }, isLoading: false };

    expect(useBagCheck("shapla", { withQuantities: true }).gone.map((line) => line.productId)).toEqual(["mug"]);
  });

  it("names nothing while the answer is loading or when there is none, and says it is checking only the first time", () => {
    state.items = [item("bag")];
    state.answer = { data: undefined, isLoading: true };
    expect(useBagCheck("shapla")).toEqual({ isChecking: true, gone: [] });

    state.answer = { data: undefined, isLoading: false };
    expect(useBagCheck("shapla")).toEqual({ isChecking: false, gone: [] });
  });

  it("copes with an answer from an API that does not name lines yet", () => {
    state.items = [item("bag")];
    state.answer = { data: { subtotal: 100 }, isLoading: false };

    expect(useBagCheck("shapla").gone).toEqual([]);
  });
});
