import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { cartQuoteKey } from "@ordexe/shared/storefront-api/hooks";
import { ApiError } from "@ordexe/shared/lib/https";
import type { CartQuote } from "@ordexe/shared/types/storefront";

// The card hands the code to the server through a shared hook; its handlers are
// captured, and called as the hook would when the server answers.
const check = vi.hoisted(() => ({
  options: undefined as
    | undefined
    | { onSuccess: (quote: unknown) => void; onError: (error: unknown) => void },
}));
vi.mock("@ordexe/shared/storefront-api/hooks", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  useValidateDiscountCode: (_slug: string, options: NonNullable<typeof check.options>) => {
    check.options = options;
    return { mutate: () => {}, isPending: false };
  },
}));
vi.mock("sonner", () => ({ toast: { error: vi.fn(), success: vi.fn() } }));

const { DiscountCodeCard } = await import("@ordexe/commerce/checkout/DiscountCodeCard");
const { toast } = await import("sonner");

const items = [{ productId: "bag", variantId: undefined, quantity: 2, itemId: undefined }];
const quote: CartQuote = {
  subtotal: 2400,
  discount: { code: "WELCOME10", title: "Welcome: 10% off", amount: 240, isFreeDelivery: false },
  unavailable: [],
};

const queries = new QueryClient();
const onApply = vi.fn();
function openCard() {
  renderToStaticMarkup(
    createElement(
      QueryClientProvider,
      { client: queries },
      createElement(DiscountCodeCard, { storeSlug: "shapla", currency: "BDT", items, appliedDiscount: null, onApply, onRemove: () => {} }),
    ),
  );
}

beforeEach(() => {
  queries.clear();
  onApply.mockClear();
  vi.mocked(toast.error).mockClear();
  vi.mocked(toast.success).mockClear();
});

describe("applying a discount code", () => {
  it("applies the code the server answers with, and keeps its answer as the quote the form asks for next, so applying a code is one request", () => {
    openCard();

    check.options!.onSuccess(quote);

    expect(onApply).toHaveBeenCalledWith("WELCOME10");
    expect(toast.success).toHaveBeenCalledWith("Discount code applied!");
    // Read the way the form reads it: the applied code, and the same lines.
    expect(queries.getQueryData(cartQuoteKey("shapla", { code: "WELCOME10", items: [{ productId: "bag", quantity: 2 }] }))).toEqual(quote);
  });

  it("shows the server's reason, and keeps and applies nothing, when the code is refused with an error", () => {
    openCard();

    check.options!.onError(new ApiError({ message: "Spend at least 1000 to use this discount", code: "BAD_REQUEST" }, 400));

    expect(toast.error).toHaveBeenCalledWith("Spend at least 1000 to use this discount");
    expect(toast.success).not.toHaveBeenCalled();
    expect(onApply).not.toHaveBeenCalled();
    expect(queries.getQueryCache().getAll()).toHaveLength(0);
  });
});
