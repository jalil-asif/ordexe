"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useForm, type Resolver } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  createProductSchema,
  type CreateProductFormValues,
} from "@/schemas/product.schema";
import { PRODUCT_TYPE } from "@ordexe/shared/types/product";
import {
  useProduct,
  useUpdateProduct,
  useDeleteProduct,
} from "@/hooks/use-products";
import { usePlanLimitHandler } from "@/hooks/use-plan-limit-handler";
import { useStoreAccess } from "@/hooks/use-store-access";
import { useRedirectWhenMissing } from "@/hooks/use-redirect-when-missing";
import { formatApiErrorDetails } from "@ordexe/shared/lib/https";
import { cleanProductVariants } from "@/lib/product-payload";
import { toast } from "sonner";
import { ProductEditHeader } from "./ProductEditHeader";
import { ProductBasicCard } from "../create/ProductBasicCard";
import { ProductPricingCard } from "../create/ProductPricingCard";
import { ProductDescriptionCard } from "../create/ProductDescriptionCard";
import { ProductMediaCards } from "../create/ProductMediaCard";
import { ProductVariantsCard } from "../create/ProductVariantsCard";
import { ProductAvailabilityCard } from "../create/ProductAvailabilityCard";
import { ProductInventoryCard } from "../create/ProductInventoryCard";
import { ProductTagsCard } from "../create/ProductTagsCard";
import { Button } from "@ordexe/ui/components/button";
import { Skeleton } from "@ordexe/ui/components/skeleton";
import { Trash2, AlertTriangle, Loader2 } from "lucide-react";

interface ProductEditViewProps {
  storePublicId: string;
  productPublicId: string;
}

export function ProductEditView({ storePublicId, productPublicId }: ProductEditViewProps) {
  const router = useRouter();
  const {
    product,
    isLoading: isFetching,
    isError,
    error,
  } = useProduct(storePublicId, productPublicId);
  const notFound = useRedirectWhenMissing(
    error,
    `/admin/stores/${storePublicId}/products`,
    "Product",
  );
  const { mutate: updateProduct, isPending: isUpdating } = useUpdateProduct();
  const { mutate: deleteProduct, isPending: isDeleting } = useDeleteProduct();
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    reset,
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
      categoryIds: [],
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

  // Pre-fill form when product loads
  useEffect(() => {
    if (product) {
      reset({
        name: product.name || "",
        description: product.description || "",
        type: product.type || PRODUCT_TYPE.PHYSICAL,
        categoryId: product.categoryId || product.category?.id || undefined,
        categoryIds: product.categories?.length
          ? product.categories.map((c) => c.id)
          : product.categoryIds?.length
            ? product.categoryIds
            : product.categoryId || product.category?.id
              ? [product.categoryId || product.category!.id]
              : [],
        sku: product.sku || "",
        weight: product.weight ?? undefined,
        price: Number(product.price) || 0,
        originalPrice: product.originalPrice
          ? Number(product.originalPrice)
          : undefined,
        costPerItem: product.costPerItem
          ? Number(product.costPerItem)
          : undefined,
        displayAsEstimatedPrice: product.displayAsEstimatedPrice ?? false,
        images: product.images || [],
        links: product.links || [],
        tags: product.tags || [],
        isVisible: product.isVisible ?? true,
        isSoldOut: product.isSoldOut ?? false,
        scheduledLaunchAt: product.scheduledLaunchAt || undefined,
        trackQuantity: product.trackQuantity ?? false,
        stock: product.stock ?? undefined,
        dailyCapacity: product.dailyCapacity ?? undefined,
        maxOrderQuantity: product.maxOrderQuantity ?? undefined,
        minOrderQuantity: product.minOrderQuantity ?? undefined,
        sortOrder: product.sortOrder ?? 0,
        variants:
          product.variants?.map((v) => ({
            id: v.id,
            name: v.name,
            price: Number(v.price) || 0,
            originalPrice: v.originalPrice ? Number(v.originalPrice) : null,
            sku: v.sku || null,
            weight: v.weight ?? null,
            stock: v.stock || 0,
          })) || [],
      });
    }
  }, [product, reset]);

  const handlePlanLimit = usePlanLimitHandler(storePublicId);
  const { canDelete } = useStoreAccess(storePublicId);

  const onSubmit = (values: CreateProductFormValues) => {
    const cleanedValues = {
      ...values,
      categoryId: values.categoryId || undefined,
      categoryIds: values.categoryIds?.length
        ? values.categoryIds
        : values.categoryId
          ? [values.categoryId]
          : [],
      sku: values.sku && values.sku.trim() !== "" ? values.sku : undefined,
      // Sales take stock while the form is open: send it only if edited.
      stock: values.stock === product?.stock ? undefined : values.stock,
      variants: cleanProductVariants(values.variants, product?.variants),
    };

    updateProduct(
      {
        storePublicId,
        productPublicId,
        payload: cleanedValues as unknown as Record<string, unknown>,
      },
      {
        onSuccess: () => {
          toast.success("Product updated successfully!");
          router.push(`/admin/stores/${storePublicId}/products`);
        },
        onError: (err) => {
          if (handlePlanLimit(err)) return;
          toast.error(
            err.message || "Failed to update product. Please check inputs.",
            { description: formatApiErrorDetails(err) },
          );
        },
      },
    );
  };

  const handleDelete = () => {
    deleteProduct(
      { storePublicId, productPublicId },
      {
        onSuccess: () => {
          toast.success("Product deleted successfully!");
          router.push(`/admin/stores/${storePublicId}/products`);
        },
        onError: (err) => {
          toast.error(err.message || "Failed to delete product.");
        },
      },
    );
  };

  if (isFetching) {
    return (
      <div className="space-y-6 pb-12 animate-pulse">
        <div className="flex items-center justify-between pb-4 border-b border-border/60">
          <Skeleton className="h-8 w-48 rounded-lg" />
          <Skeleton className="h-9 w-24 rounded-lg" />
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
          <div className="lg:col-span-2 space-y-6">
            <Skeleton className="h-64 w-full rounded-2xl" />
            <Skeleton className="h-48 w-full rounded-2xl" />
          </div>
          <div className="lg:col-span-1 space-y-6">
            <Skeleton className="h-56 w-full rounded-2xl" />
          </div>
        </div>
      </div>
    );
  }

  if (notFound) return null;

  if (isError || !product) {
    return (
      <div className="p-8 text-center bg-destructive/5 border border-destructive/20 rounded-2xl text-destructive font-medium text-sm my-6">
        Failed to load product details. It may have been deleted or you do not
        have access.
      </div>
    );
  }

  return (
    <div className="space-y-8 pb-16">
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        {/* Top Header Bar */}
        <ProductEditHeader
          storePublicId={storePublicId}
          isSubmitting={isUpdating}
          isDeleting={isDeleting}
          onDelete={canDelete ? () => setShowDeleteConfirm(true) : undefined}
        />

        {/* Main Form Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
          {/* Left Column: Core Product Details */}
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

          {/* Right Column: Availability, Inventory & Tags */}
          <div className="lg:col-span-1 space-y-6">
            <ProductAvailabilityCard setValue={setValue} watch={watch} />
            <ProductInventoryCard setValue={setValue} watch={watch} />
            <ProductTagsCard setValue={setValue} watch={watch} />
          </div>
        </div>
      </form>

      {/* Danger Zone / Delete Section at the bottom */}
      <div className="rounded-2xl border border-destructive/30 bg-destructive/5 p-6 shadow-2xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <h3 className="text-base font-semibold text-destructive flex items-center gap-2">
              <AlertTriangle className="size-4" />
              <span>Danger Zone</span>
            </h3>
            <p className="text-xs text-muted-foreground">
              Once you delete a product, all of its variants, images, and
              inventory records will be permanently removed. This action cannot
              be undone.
            </p>
          </div>
          <Button
            type="button"
            variant="destructive"
            size="sm"
            onClick={() => setShowDeleteConfirm(true)}
            disabled={isDeleting}
            className="shrink-0 gap-1.5"
          >
            {isDeleting ? (
              <Loader2 className="size-3.5 animate-spin" />
            ) : (
              <Trash2 className="size-3.5" />
            )}
            <span>Delete Product</span>
          </Button>
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      {showDeleteConfirm && (
        <div className="fixed inset-0 z-50 bg-background/80 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in-50">
          <div className="bg-card border border-border rounded-2xl p-6 max-w-md w-full shadow-lg space-y-5">
            <div className="flex items-center gap-3 text-destructive">
              <div className="size-10 rounded-xl bg-destructive/10 flex items-center justify-center shrink-0">
                <AlertTriangle className="size-5" />
              </div>
              <div>
                <h4 className="font-heading font-bold text-base text-foreground">
                  Delete Product?
                </h4>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Are you absolutely sure you want to delete &ldquo;
                  {product.name}&rdquo;?
                </p>
              </div>
            </div>

            <p className="text-xs text-muted-foreground bg-muted/40 p-3 rounded-xl border border-border/60">
              This will permanently delete the product from your store catalog.
              Customers will no longer be able to purchase it.
            </p>

            <div className="flex items-center justify-end gap-3 pt-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setShowDeleteConfirm(false)}
                disabled={isDeleting}
              >
                Cancel
              </Button>
              <Button
                type="button"
                variant="destructive"
                size="sm"
                onClick={handleDelete}
                disabled={isDeleting}
                className="gap-1.5"
              >
                {isDeleting ? (
                  <Loader2 className="size-3.5 animate-spin" />
                ) : (
                  <Trash2 className="size-3.5" />
                )}
                <span>Yes, Delete</span>
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
