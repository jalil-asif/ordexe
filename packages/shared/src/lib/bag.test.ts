import { describe, expect, it } from "vitest";
import { isSameLine } from "./bag";

describe("isSameLine", () => {
  it("is the same line for the same product and variant", () => {
    expect(isSameLine({ productId: "shirt", variantId: "xl" }, { productId: "shirt", variantId: "xl" })).toBe(true);
    expect(isSameLine({ productId: "bag" }, { productId: "bag" })).toBe(true);
  });

  it("reads an empty variant id as none", () => {
    expect(isSameLine({ productId: "bag", variantId: "" }, { productId: "bag" })).toBe(true);
  });

  it("is not the same line for another size of the product, or another product", () => {
    expect(isSameLine({ productId: "shirt", variantId: "xl" }, { productId: "shirt", variantId: "m" })).toBe(false);
    expect(isSameLine({ productId: "shirt", variantId: "xl" }, { productId: "shirt" })).toBe(false);
    expect(isSameLine({ productId: "shirt" }, { productId: "mug" })).toBe(false);
  });
});
