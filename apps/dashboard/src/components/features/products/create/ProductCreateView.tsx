"use client";

import { useRouter } from "next/navigation";
import { useForm, type Resolver } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  createProductSchema,
  type CreateProductFormValues,
} from "@/schemas/product.schema";
import { PRODUCT_TYPE } from "@ordexe/shared/types/product";
import { useCreateProduct } from "@/hooks/use-products";
import { usePlanLimitHandler } from "@/hooks/use-plan-limit-handler";
import { formatApiErrorDetails } from "@ordexe/shared/lib/https";
import { cleanProductVariants } from "@/lib/product-payload";
import { toast } from "sonner";
import { ProductCreateHeader } from "./ProductCreateHeader";
import { ProductBasicCard } from "./ProductBasicCard";
import { ProductPricingCard } from "./ProductPricingCard";
import { ProductDescriptionCard } from "./ProductDescriptionCard";
import { ProductMediaCards } from "./ProductMediaCard";
import { ProductVariantsCard } from "./ProductVariantsCard";
import { ProductAvailabilityCard } from "./ProductAvailabilityCard";
import { ProductInventoryCard } from "./ProductInventoryCard";
import { ProductTagsCard } from "./ProductTagsCard";

interface ProductCreateViewProps {
  storePublicId: string;
}

export function ProductCreateView({ storePublicId }: ProductCreateViewProps) {
  const router = useRouter();
  const { mutate: createProduct, isPending } = useCreateProduct();
  const handlePlanLimit = usePlanLimitHandler(storePublicId);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm<CreateProductFormValues>({
    resolver: zodResolver(
      createProductSchema,
    ) as Resolver<CreateProductFormValues>,
    defaultValues: {
      name: "",
      description: "",
      type: PRODUCT_TYPE.PHYSICAL,
      categoryId: undefined,
      sku: "",
      weight: undefined,
      price: 0,
      originalPrice: undefined,
      costPerItem: undefined,
      displayAsEstimatedPrice: false,
      images: [],
      links: [],
      tags: [],
      isVisible: true,
      isSoldOut: false,
      scheduledLaunchAt: undefined,
      trackQuantity: false,
      stock: undefined,
      dailyCapacity: undefined,
      maxOrderQuantity: undefined,
      minOrderQuantity: undefined,
      sortOrder: 0,
      variants: [],
    },
  });

  const onSubmit = (values: CreateProductFormValues) => {
    const cleanedValues = {
      ...values,
      categoryId: values.categoryId || undefined,
      categoryIds: values.categoryIds?.length
        ? values.categoryIds
        : values.categoryId
          ? [values.categoryId]
          : undefined,
      sku: values.sku && values.sku.trim() !== "" ? values.sku : undefined,
      variants: cleanProductVariants(values.variants),
    };

    createProduct(
      {
        storePublicId,
        payload: cleanedValues as unknown as Record<string, unknown>,
      },
      {
        onSuccess: () => {
          toast.success("Product created successfully!");
          router.push(`/admin/stores/${storePublicId}/products`);
        },
        onError: (err) => {
          if (handlePlanLimit(err)) return;
          toast.error(
            err.message || "Failed to create product. Please check inputs.",
            { description: formatApiErrorDetails(err) },
          );
        },
      },
    );
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6 pb-12">
      {/* Top Header Bar */}
      <ProductCreateHeader storePublicId={storePublicId} isSubmitting={isPending} />

      {/* Main Form Grid (Mobile-first: 1 col on mobile, 3 cols on desktop) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        {/* Left Column: Core Product Details (Takes 2 columns on desktop) */}
        <div className="lg:col-span-2 space-y-6">
          <ProductBasicCard
            storePublicId={storePublicId}
            register={register}
            setValue={setValue}
            watch={watch}
            errors={errors}
          />
          <ProductPricingCard
            storePublicId={storePublicId}
            register={register}
            setValue={setValue}
            watch={watch}
            errors={errors}
          />
          <ProductDescriptionCard
            setValue={setValue}
            watch={watch}
          />
          <ProductMediaCards
            storePublicId={storePublicId}
            setValue={setValue}
            watch={watch}
          />
          <ProductVariantsCard storePublicId={storePublicId} setValue={setValue} watch={watch} />
        </div>

        {/* Right Column: Availability, Inventory & Tags (Takes 1 column on desktop) */}
        <div className="lg:col-span-1 space-y-6">
          <ProductAvailabilityCard setValue={setValue} watch={watch} />
          <ProductInventoryCard setValue={setValue} watch={watch} />
          <ProductTagsCard setValue={setValue} watch={watch} />
        </div>
      </div>
    </form>
  );
}
