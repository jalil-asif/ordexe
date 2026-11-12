import type { CreateProductFormValues } from "@/schemas/product.schema";

type FormVariant = CreateProductFormValues["variants"][number];

/**
 * The API's variant schema marks optional fields as `optional()`, which rejects
 * `null`. The form uses `null` for cleared inputs, so drop those (and empty
 * SKUs) before sending. A saved variant keeps its `id`, or the API deletes and
 * re-creates it.
 */
export function cleanProductVariants(variants: FormVariant[] | undefined) {
  return (variants ?? []).map((variant) => ({
    id: variant.id,
    name: variant.name,
    price: variant.price,
    stock: variant.stock,
    originalPrice: variant.originalPrice ?? undefined,
    weight: variant.weight ?? undefined,
    sku: variant.sku?.trim() ? variant.sku : undefined,
  }));
}
