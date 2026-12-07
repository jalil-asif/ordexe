import { describe, expect, it } from "vitest";
import { homeDescription, homeTitle, pageTitle } from "./seo";

describe("pageTitle", () => {
  it("is Page - Store | Ordexe, and without the brand when the plan removes it", () => {
    expect(pageTitle("Blue Shirt", "Shapla", true)).toBe("Blue Shirt - Shapla | Ordexe");
    expect(pageTitle("Blue Shirt", "Shapla", false)).toBe("Blue Shirt - Shapla");
  });

  it("takes the same style for the bag, checkout, search and order pages", () => {
    expect(pageTitle("Shopping Bag", "Shapla", true)).toBe("Shopping Bag - Shapla | Ordexe");
    expect(pageTitle("Confirm Order", "Shapla", false)).toBe("Confirm Order - Shapla");
  });
});

describe("homeTitle", () => {
  it("uses the store's own title, else its name", () => {
    expect(homeTitle("Best shirts in Dhaka", "Shapla", true)).toBe("Best shirts in Dhaka | Ordexe");
    expect(homeTitle(null, "Shapla", true)).toBe("Shapla | Ordexe");
    expect(homeTitle("", "Shapla", false)).toBe("Shapla");
  });
});

describe("homeDescription", () => {
  it("adds the brand, unless the plan removes it", () => {
    expect(homeDescription("Shirts made in Dhaka", true)).toBe("Shirts made in Dhaka | Ordexe");
    expect(homeDescription("Shirts made in Dhaka", false)).toBe("Shirts made in Dhaka");
  });

  it("is nothing when the store has no description", () => {
    expect(homeDescription(null, true)).toBeUndefined();
    expect(homeDescription("", false)).toBeUndefined();
  });
});
