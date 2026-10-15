"use client";

import { ProductCategory } from "@/types/product";
import Image from "next/image";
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
      <h1 className="text-xl font-semibold text-center">Season Collection</h1>
      <div className="max-w-4xl mx-auto px-4 py-6 w-full">
        <div className="flex items-center justify-center flex-wrap gap-4 sm:gap-6">
          {categories?.map((category) => (
            <div key={category.id} className="flex flex-col items-center">
              <Link
                href={sp(`/categories/${category.slug || category.id}`)}
                className="h-15 sm:h-25 w-15 sm:w-25 rounded-2xl overflow-hidden shadow block"
              >
                <Image
                  src={category.image || "https://placehold.net/400x400.png"}
                  alt={category.name}
                  width={100}
                  height={100}
                  className="w-full h-full"
                />
              </Link>
              <h2 className="text-sm font-medium mt-2">{category.name}</h2>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default ProductCategories;
