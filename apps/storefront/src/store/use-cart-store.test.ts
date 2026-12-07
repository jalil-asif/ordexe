import { beforeEach, describe, expect, it, vi } from "vitest";

/** The browser's localStorage: keys are what `Object.keys` lists, and the methods are not among them. */
function browserStorage(saved: Record<string, string> = {}) {
  const data: Record<string, string> = { ...saved };
  Object.defineProperties(data, {
    getItem: { value: (key: string) => data[key] ?? null },
    setItem: { value: (key: string, value: string) => (data[key] = value) },
    removeItem: { value: (key: string) => delete data[key] },
  });
  return data;
}

const line = (storeSlug: string, productId: string, quantity = 1) => ({
  productId,
  name: productId,
  price: 100,
  quantity,
  storeSlug,
});

/** The bag store as the page loads it: read from this storage when the module starts. */
async function openBag(saved?: Record<string, string>) {
  vi.resetModules();
  const storage = browserStorage(saved);
  vi.stubGlobal("localStorage", storage);
  const { useCartStore } = await import("./use-cart-store");
  return { bag: useCartStore, storage };
}

beforeEach(() => vi.unstubAllGlobals());

describe("the bag in the browser", () => {
  it("is kept under one key per store, named after the store", async () => {
    const { bag, storage } = await openBag();

    bag.getState().addItem(line("shapla-lifestyle", "bag"));
    bag.getState().addItem(line("shapla-outlet", "scarf"));
    bag.getState().addItem(line("shapla-outlet", "wallet"));

    expect(Object.keys(storage).sort()).toEqual([
      "ordexe-cart:shapla-lifestyle",
      "ordexe-cart:shapla-outlet",
    ]);
    const outlet = JSON.parse(storage["ordexe-cart:shapla-outlet"]!) as { productId: string }[];
    expect(outlet.map((item) => item.productId)).toEqual(["scarf", "wallet"]);
  });

  it("is read back from every store's key when the page loads", async () => {
    const { bag } = await openBag({
      "ordexe-cart:shapla-lifestyle": JSON.stringify([line("shapla-lifestyle", "bag", 2)]),
      "ordexe-cart:shapla-outlet": JSON.stringify([line("shapla-outlet", "scarf")]),
      "ordexe-customer:shapla-outlet": JSON.stringify({ customerName: "Rina" }),
    });

    expect(bag.getState().items.map((item) => `${item.storeSlug}/${item.productId}`).sort()).toEqual([
      "shapla-lifestyle/bag",
      "shapla-outlet/scarf",
    ]);
  });

  it("drops a store's key when its bag is emptied, and leaves the others (and the saved customer) alone", async () => {
    const { bag, storage } = await openBag({
      "ordexe-cart:shapla-lifestyle": JSON.stringify([line("shapla-lifestyle", "bag")]),
      "ordexe-cart:shapla-outlet": JSON.stringify([line("shapla-outlet", "scarf")]),
      "ordexe-customer:shapla-outlet": JSON.stringify({ customerName: "Rina" }),
    });

    bag.getState().clearCart("shapla-outlet");

    expect(Object.keys(storage).sort()).toEqual(["ordexe-cart:shapla-lifestyle", "ordexe-customer:shapla-outlet"]);
  });

  it("forgets the single key every store's bag used to share, and starts from empty", async () => {
    const { bag, storage } = await openBag({
      "ordexe-cart-storage": JSON.stringify({ state: { items: [line("shapla-lifestyle", "old")] }, version: 2 }),
    });

    expect(bag.getState().items).toEqual([]);
    expect(Object.keys(storage)).toEqual([]);
  });

  it("leaves alone a store's bag that another tab saved, when this tab saves another store's", async () => {
    const { bag, storage } = await openBag({});
    // Another tab saved store X's bag after this one loaded.
    storage["ordexe-cart:store-x"] = JSON.stringify([line("store-x", "p")]);

    bag.getState().addItem(line("store-y", "q"));

    expect(Object.keys(storage).sort()).toEqual(["ordexe-cart:store-x", "ordexe-cart:store-y"]);
  });

  it("leaves out a bag it cannot read, not every store's: the good ones load and survive the next save", async () => {
    const { bag, storage } = await openBag({
      "ordexe-cart:store-x": JSON.stringify([line("store-x", "p")]),
      "ordexe-cart:store-y": "{oops",
      "ordexe-cart:store-z": JSON.stringify({ not: "a list" }),
    });

    expect(bag.getState().items.map((item) => item.storeSlug)).toEqual(["store-x"]);
    bag.getState().addItem(line("store-w", "r"));

    expect(Object.keys(storage).sort()).toEqual(["ordexe-cart:store-w", "ordexe-cart:store-x"]);
    expect(JSON.parse(storage["ordexe-cart:store-x"]!)).toHaveLength(1);
  });

  it("starts empty, and still works for the visit, when the browser keeps no storage", async () => {
    vi.resetModules();
    vi.stubGlobal("localStorage", undefined);
    const { useCartStore } = await import("./use-cart-store");

    expect(useCartStore.getState().items).toEqual([]);
    expect(() => useCartStore.getState().addItem(line("shapla-outlet", "scarf"))).not.toThrow();
    expect(useCartStore.getState().items).toHaveLength(1);
  });
});
