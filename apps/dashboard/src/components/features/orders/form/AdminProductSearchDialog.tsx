"use client";

import { useState } from "react";
import { useProducts } from "@/hooks/use-products";
import type { Product, ProductVariant } from "@ordexe/shared/types/product";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@ordexe/ui/components/dialog";
import { Input } from "@ordexe/ui/components/input";
import { Button } from "@ordexe/ui/components/button";
import { Loader2, SearchIcon, PlusIcon, ChevronLeftIcon } from "lucide-react";
import { MediaImage } from "@ordexe/ui/components/media-image";
import { useStore } from "@/hooks/use-stores";
import { getCurrencySymbol } from "@ordexe/shared/lib/format";

export interface SelectedProductItem {
  product: Product;
  variant?: ProductVariant;
  quantity: number;
}

interface AdminProductSearchDialogProps {
  storePublicId: string;
  onSelect: (item: SelectedProductItem) => void;
  children: React.ReactNode;
}

export function AdminProductSearchDialog({
  storePublicId,
  onSelect,
  children,
}: AdminProductSearchDialogProps) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const { store } = useStore(storePublicId);
  const currencySymbol = getCurrencySymbol(store?.meta?.currency);

  const { products, isLoading } = useProducts(storePublicId, { search, limit: 20 });

  const handleProductClick = (product: Product) => {
    if (product.variants && product.variants.length) {
      setSelectedProduct(product);
    } else {
      onSelect({ product, quantity: 1 });
      setOpen(false);
      setSearch("");
    }
  };

  const handleVariantSelect = (variant: ProductVariant) => {
    if (!selectedProduct) return;
    onSelect({ product: selectedProduct, variant, quantity: 1 });
    setOpen(false);
    setSelectedProduct(null);
    setSearch("");
  };

  const handleOpenChange = (isOpen: boolean) => {
    setOpen(isOpen);
    if (!isOpen) {
      setSelectedProduct(null);
      setSearch("");
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent className="max-w-md max-h-[80vh] flex flex-col p-4">
        <DialogHeader className="mb-2">
          <div className="flex items-center gap-2">
            {selectedProduct && (
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8 -ml-2"
                onClick={() => setSelectedProduct(null)}
              >
                <ChevronLeftIcon className="size-4" />
              </Button>
            )}
            <DialogTitle>
              {selectedProduct ? "Select Variant" : "Select Product"}
            </DialogTitle>
          </div>
        </DialogHeader>

        {!selectedProduct && (
          <div className="relative">
            <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
            <Input
              placeholder="Search products..."
              className="pl-9"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        )}

        <div className="flex-1 overflow-y-auto min-h-75 rounded-md p-2">
          {selectedProduct ? (
            <div className="space-y-2">
              <div className="p-2 mb-2 flex items-center gap-3">
                <div className="relative size-10 rounded shrink-0 overflow-hidden">
                  {selectedProduct.images?.[0]?.url && (
                    <MediaImage
                      src={selectedProduct.images[0].url}
                      alt={selectedProduct.name}
                      fill
                      sizes="40px"
                      className="object-cover"
                    />
                  )}
                </div>
                <div className="font-medium">{selectedProduct.name}</div>
              </div>

              {selectedProduct.variants?.map((variant) => (
                <div
                  key={variant.id}
                  className="flex items-center justify-between gap-3 p-3 bg-background rounded-md hover:border-primary/50 transition-colors"
                >
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-sm truncate">
                      {variant.name}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {currencySymbol}{variant.price}
                    </p>
                  </div>
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={() => handleVariantSelect(variant)}
                  >
                    <PlusIcon className="size-4 mr-1" /> Add
                  </Button>
                </div>
              ))}
            </div>
          ) : isLoading ? (
            <div className="flex h-full items-center justify-center">
              <Loader2 className="size-6 animate-spin text-muted-foreground" />
            </div>
          ) : products.length === 0 ? (
            <div className="flex h-full items-center justify-center text-sm text-muted-foreground">
              No products found.
            </div>
          ) : (
            <div className="space-y-2">
              {products.map((product) => (
                <div
                  key={product.id}
                  className="flex items-center justify-between gap-3 p-3 bg-muted/50 rounded-md cursor-pointer hover:border-primary/50 transition-colors"
                  onClick={() => handleProductClick(product)}
                >
                  <div className="flex items-center gap-3 flex-1 min-w-0">
                    <div className="relative size-12 rounded bg-muted shrink-0 overflow-hidden">
                      {product.images?.[0]?.url && (
                        <MediaImage
                          src={product.images[0].url}
                          alt={product.name}
                          fill
                          sizes="48px"
                          className="object-cover"
                        />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-sm truncate">
                        {product.name}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {product.variants?.length
                          ? `${product.variants.length} variants`
                          : `${currencySymbol}${product.price}`}
                      </p>
                    </div>
                  </div>
                  <Button
                    size="sm"
                    variant="secondary"
                    className="pointer-events-none"
                  >
                    {product.variants?.length ? (
                      "Select"
                    ) : (
                      <>
                        <PlusIcon className="size-4 mr-1" /> Add
                      </>
                    )}
                  </Button>
                </div>
              ))}
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
