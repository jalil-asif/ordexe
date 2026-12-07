import { beforeEach, describe, expect, it, vi } from "vitest";

// Which endpoint each thing the storefront asks goes to, and with what.
const post = vi.hoisted(() => vi.fn());
vi.mock("../lib/https", () => ({ api: { post, get: vi.fn() } }));

const { checkAvailability, quoteCart, validateDiscountCode, PUBLIC_REQUEST } = await import("./public");

beforeEach(() => post.mockReset());

describe("the bag's calls", () => {
  it("the bag page asks which lines are gone from its own endpoint, sending only the lines", async () => {
    await checkAvailability("shapla", [{ productId: "bag" }, { productId: "shirt", variantId: "m" }]);

    expect(post).toHaveBeenCalledWith(
      "/s/shapla/check-availability",
      { items: [{ productId: "bag" }, { productId: "shirt", variantId: "m" }] },
      PUBLIC_REQUEST,
    );
  });

  it("checkout asks for the bag priced from the quote endpoint", async () => {
    const payload = { items: [{ productId: "bag", quantity: 2 }] };

    await quoteCart("shapla", payload);

    expect(post).toHaveBeenCalledWith("/s/shapla/quote", payload, PUBLIC_REQUEST);
  });

  it("applying a code asks the validate-discount endpoint, with the code", async () => {
    const payload = { code: "WELCOME10", items: [{ productId: "bag", quantity: 2 }] };

    await validateDiscountCode("shapla", payload);

    expect(post).toHaveBeenCalledWith("/s/shapla/validate-discount", payload, PUBLIC_REQUEST);
  });

  it("writes the store into the path safely", async () => {
    await checkAvailability("a b/c", [{ productId: "bag" }]);

    expect(post.mock.calls[0]![0]).toBe("/s/a%20b%2Fc/check-availability");
  });
});
