"use client";

import { ProductCategory } from "@ordexe/shared/types/product";
import { MediaImage } from "@ordexe/ui/components/media-image";
import Link from "next/link";
import { useStorefrontPath } from "@/components/features/storefront/shared/StorefrontBaseProvider";

const ProductCategories = ({
  categories,
}: {
  categories: ProductCategory[];
}) => {
  const sp = useStorefrontPath();
  return (
    <div className="px-4 mt-8">
      <h2 className="text-xl font-semibold text-center">Shop by category</h2>
      <div className="max-w-4xl mx-auto px-4 py-6 w-full">
        <div className="flex items-center justify-center flex-wrap gap-4 sm:gap-6">
          {categories?.map((category) => (
            <div key={category.id} className="flex flex-col items-center">
              <Link
                href={sp(`/categories/${category.slug || category.publicId}`)}
                className="h-15 sm:h-25 w-15 sm:w-25 rounded-2xl overflow-hidden shadow block"
              >
                {category.image ? (
                  <MediaImage
                    src={category.image}
                    alt={category.name}
                    width={100}
                    height={100}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <span className="w-full h-full flex items-center justify-center bg-subtle text-lg sm:text-2xl font-semibold text-muted-foreground">
                    {category.name.charAt(0).toUpperCase()}
                  </span>
                )}
              </Link>
              <h3 className="text-sm font-medium mt-2">{category.name}</h3>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default ProductCategories;
