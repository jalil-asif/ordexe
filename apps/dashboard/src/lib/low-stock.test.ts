import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { LOW_STOCK_THRESHOLD } from "@ordexe/shared/types/product";

// The API's constant sits beside this repo in a developer's checkout. Without it (CI, a lone clone) there is nothing to compare.
const apiProduct = join(__dirname, "../../../../../ordexe-api/src/modules/products/entities/product.entity.ts");

describe.skipIf(!existsSync(apiProduct))("LOW_STOCK_THRESHOLD", () => {
  it("is the API's: the filter lists what the API counts as low, and the table marks the same variants", () => {
    const api = /export const LOW_STOCK_THRESHOLD = (\d+);/.exec(readFileSync(apiProduct, "utf8"))?.[1];

    expect(LOW_STOCK_THRESHOLD).toBe(Number(api));
  });
});
