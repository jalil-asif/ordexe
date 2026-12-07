import { QueryClient, QueryObserver } from "@tanstack/react-query";
import { beforeEach, describe, expect, it, vi } from "vitest";

// The query library is stood in for, to see what each hook asks it to run;
// the fetchers are stood in for, to see which one that is.
const captured = vi.hoisted(() => ({ options: undefined as any })); // eslint-disable-line @typescript-eslint/no-explicit-any
vi.mock("@tanstack/react-query", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  useQuery: (options: unknown) => ((captured.options = options), {}),
  useMutation: (options: unknown) => ((captured.options = options), {}),
}));
vi.mock("./public", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  checkAvailability: vi.fn(),
  quoteCart: vi.fn(),
  validateDiscountCode: vi.fn(),
}));

const { availabilityKey, bagQueryKey, cartQuoteKey, useAvailability, useCartQuote, useValidateDiscountCode } = await import("./hooks");
const { checkAvailability, quoteCart, validateDiscountCode } = await import("./public");

const lines = [{ productId: "bag" }];
const payload = { items: [{ productId: "bag", quantity: 2 }] };

beforeEach(() => {
  captured.options = undefined;
  vi.mocked(checkAvailability).mockClear();
  vi.mocked(quoteCart).mockClear();
  vi.mocked(validateDiscountCode).mockClear();
});

describe("which call each hook makes", () => {
  it("the bag page's check asks for availability, nothing else", async () => {
    useAvailability("shapla", lines, { enabled: true });

    await captured.options.queryFn();

    expect(checkAvailability).toHaveBeenCalledWith("shapla", lines);
    expect(quoteCart).not.toHaveBeenCalled();
    expect(validateDiscountCode).not.toHaveBeenCalled();
    expect(captured.options.queryKey).toEqual(availabilityKey("shapla", lines));
  });

  it("checkout's quote asks for the bag priced, not a code checked", async () => {
    useCartQuote("shapla", payload, { enabled: true });

    await captured.options.queryFn();

    expect(quoteCart).toHaveBeenCalledWith("shapla", payload);
    expect(checkAvailability).not.toHaveBeenCalled();
    expect(validateDiscountCode).not.toHaveBeenCalled();
    expect(captured.options.queryKey).toEqual(cartQuoteKey("shapla", payload));
  });

  it("applying a code asks for the code to be validated", async () => {
    useValidateDiscountCode("shapla");

    await captured.options.mutationFn({ code: "WELCOME10", ...payload });

    expect(validateDiscountCode).toHaveBeenCalledWith("shapla", { code: "WELCOME10", ...payload });
    expect(quoteCart).not.toHaveBeenCalled();
    expect(checkAvailability).not.toHaveBeenCalled();
  });

  it.each([
    ["the availability check", () => useAvailability("shapla", [], { enabled: true })],
    ["the quote", () => useCartQuote("shapla", { items: [] }, { enabled: true })],
    ["the availability check when asked not to", () => useAvailability("shapla", lines, { enabled: false })],
    ["the quote when asked not to", () => useCartQuote("shapla", payload, { enabled: false })],
  ])("does not ask %s for an empty bag, or when it is told not to", (_case, ask) => {
    ask();

    expect(captured.options.enabled).toBe(false);
  });
});

describe("when the bag is asked about again", () => {
  /** The storefront's own default: an answer is fresh for a minute. */
  const storefrontQueries = () => new QueryClient({ defaultOptions: { queries: { staleTime: 60_000 } } });

  it("asks every time the bag page opens, even right after it asked: checkout may have found a line gone since", async () => {
    vi.mocked(checkAvailability).mockResolvedValue({ unavailable: [] });
    const queries = storefrontQueries();
    useAvailability("shapla", lines, { enabled: true });
    queries.setQueryData(availabilityKey("shapla", lines), { unavailable: [] }); // answered a moment ago

    const close = new QueryObserver(queries, captured.options).subscribe(() => {});

    await vi.waitFor(() => expect(checkAvailability).toHaveBeenCalledTimes(1));
    close();
  });

  it("does not ask checkout's quote again just because the form opens it: they share one request", async () => {
    vi.mocked(quoteCart).mockResolvedValue({ subtotal: 0, discount: null, unavailable: [] });
    const queries = storefrontQueries();
    useCartQuote("shapla", payload, { enabled: true });
    queries.setQueryData(cartQuoteKey("shapla", payload), { subtotal: 0, discount: null, unavailable: [] }); // the page asked a moment ago

    const close = new QueryObserver(queries, captured.options).subscribe(() => {});
    await new Promise((resolve) => setTimeout(resolve, 20));
    close();

    expect(quoteCart).not.toHaveBeenCalled();
  });
});

describe("what the server says about the bag", () => {
  it("is asked again together: one key refreshes the bag page's availability and checkout's quote, so a refused order is not answered from the cache", () => {
    const queries = new QueryClient();
    queries.setQueryData(availabilityKey("shapla", lines), { unavailable: [] });
    queries.setQueryData(cartQuoteKey("shapla", payload), { subtotal: 100 });
    queries.setQueryData(availabilityKey("other-store", lines), { unavailable: [] });

    void queries.invalidateQueries({ queryKey: bagQueryKey("shapla") });

    expect(queries.getQueryState(availabilityKey("shapla", lines))?.isInvalidated).toBe(true);
    expect(queries.getQueryState(cartQuoteKey("shapla", payload))?.isInvalidated).toBe(true);
    expect(queries.getQueryState(availabilityKey("other-store", lines))?.isInvalidated).toBe(false);
  });
});
