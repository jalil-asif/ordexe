import { describe, expect, it } from "vitest";
import { MAX_UPLOAD_BYTES, uploadLimitLabel } from "./upload-limits";

describe("upload limits", () => {
  it("hold the caps the API enforces (keep in step with MAX_UPLOAD_BYTES in ordexe-api), folder by folder", () => {
    expect(MAX_UPLOAD_BYTES).toEqual({
      products: 5 * 1024 * 1024,
      categories: 1024 * 1024,
      logo: 500 * 1024,
      appearance: 1024 * 1024,
      favicon: 100 * 1024,
      "seo-image": 500 * 1024,
    });
  });

  it("words a limit in KB under a megabyte and in MB above", () => {
    expect(uploadLimitLabel("products")).toBe("5MB");
    expect(uploadLimitLabel("appearance")).toBe("1MB");
    expect(uploadLimitLabel("logo")).toBe("500KB");
    expect(uploadLimitLabel("favicon")).toBe("100KB");
  });
});
