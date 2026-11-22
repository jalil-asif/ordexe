import type { CreateProductFormValues } from "@/schemas/product.schema";
import type { ProductVariant } from "@ordexe/shared/types/product";

type FormVariant = CreateProductFormValues["variants"][number];

/**
 * The API's variant schema marks optional fields as `optional()`, which rejects
 * `null`. The form uses `null` for cleared inputs, so drop those (and empty
 * SKUs) before sending. A saved variant keeps its `id`, or the API deletes and
 * re-creates it. Its stock is sent only when it differs from `saved` (the
 * variants the form opened with): sales take stock while the form is open.
 */
export function cleanProductVariants(
  variants: FormVariant[] | undefined,
  saved: ProductVariant[] = [],
) {
  return (variants ?? []).map((variant, index) => ({
    id: variant.id,
    name: variant.name,
    price: variant.price,
    stock:
      variant.stock === saved.find((v) => v.publicId === variant.id)?.stock
        ? undefined
        : variant.stock,
    originalPrice: variant.originalPrice ?? undefined,
    weight: variant.weight ?? undefined,
    sku: variant.sku?.trim() ? variant.sku : undefined,
    sortOrder: index,
  }));
}
