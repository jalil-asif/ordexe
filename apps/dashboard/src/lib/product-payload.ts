import type { CreateProductFormValues } from "@/schemas/product.schema";
import type { ProductVariant } from "@ordexe/shared/types/product";

type FormVariant = CreateProductFormValues["variants"][number];

/** The stock to save: null when not tracked, a blank tracked input as 0. */
export function stockToSave(tracked: boolean, stock: number | null | undefined) {
  return tracked ? (stock ?? 0) : null;
}

/**
 * The API's variant schema marks optional fields as `optional()`, which rejects
 * `null`. The form uses `null` for cleared inputs, so drop those (and empty
 * SKUs) before sending. A saved variant keeps its `id`, or the API deletes and
 * re-creates it. Its stock (null when not `tracked`) is sent only when it
 * differs from `saved` (the variants the form opened with): sales take stock
 * while the form is open. Its image too, null or "" removing it.
 */
export function cleanProductVariants(
  variants: FormVariant[] | undefined,
  tracked: boolean,
  saved: ProductVariant[] = [],
) {
  return (variants ?? []).map((variant, index) => {
    const before = saved.find((v) => v.publicId === variant.id);
    const stock = stockToSave(tracked, variant.stock);
    const image = variant.image || null;
    return {
      id: variant.id,
      name: variant.name,
      price: variant.price,
      stock: stock === before?.stock ? undefined : stock,
      image: image === (before?.image ?? null) ? undefined : image,
      originalPrice: variant.originalPrice ?? undefined,
      weight: variant.weight ?? undefined,
      sku: variant.sku?.trim() ? variant.sku : undefined,
      sortOrder: index,
    };
  });
}
