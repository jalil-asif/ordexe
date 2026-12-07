import type { BagLine } from "../types/storefront";

/** Whether two lines of a bag are the same product and variant; an empty variant id is none. */
export const isSameLine = (a: BagLine, b: BagLine) =>
  a.productId === b.productId && (a.variantId || undefined) === (b.variantId || undefined);
