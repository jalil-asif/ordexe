"use client";

import { useState } from "react";
import { useProducts } from "@/hooks/use-products";
import type { Product, ProductVariant } from "@/types/product";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Loader2, SearchIcon, PlusIcon } from "lucide-react";
import Image from "next/image";
import { useStore } from "@/hooks/use-stores";
import { getCurrencySymbol } from "@/lib/utils";

export interface SelectedProductItem {
  product: Product;
  variant?: ProductVariant;
  quantity: number;
}

interface AdminProductSearchDialogProps {
  storeId: string;
  onSelect: (item: SelectedProductItem) => void;
  children: React.ReactNode;
}

export function AdminProductSearchDialog({
  storeId,
  onSelect,
  children,
}: AdminProductSearchDialogProps) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const { store } = useStore(storeId);
  const currencySymbol = getCurrencySymbol(store?.meta?.currency);

  const { products, isLoading } = useProducts(storeId, { search, limit: 10 });

  const handleSelect = (product: Product, variant?: ProductVariant) => {
    onSelect({ product, variant, quantity: 1 });
    setOpen(false);
    setSearch("");
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent className="max-w-2xl max-h-[80vh] flex flex-col">
        <DialogHeader>
          <DialogTitle>Search Products</DialogTitle>
        </DialogHeader>

        <div className="relative">
          <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
          <Input
            placeholder="Search by product name..."
            className="pl-9"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div className="flex-1 overflow-y-auto min-h-75 rounded-md p-2">
          {isLoading ? (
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
                  className="rounded-md flex flex-col gap-2"
                >
                  <div className="flex items-center gap-3">
                    <div className="relative size-12 rounded bg-muted shrink-0 overflow-hidden">
                      {product.images?.[0]?.url ? (
                        <Image
                          src={product.images[0].url}
                          alt={product.name}
                          fill
                          sizes="48px"
                          className="object-cover"
                        />
                      ) : null}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium truncate">{product.name}</p>
                      <p className="text-sm text-muted-foreground">
                        {product.variants?.length
                          ? `${product.variants.length} variants`
                          : `${currencySymbol}${product.price}`}
                      </p>
                    </div>
                    {!product.variants?.length && (
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={() => handleSelect(product)}
                      >
                        <PlusIcon className="size-4 mr-1" /> Add
                      </Button>
                    )}
                  </div>

                  {product.variants && product.variants.length && (
                    <div className="pl-15 space-y-2 mt-2 pt-2">
                      {product.variants.map((variant) => (
                        <div
                          key={variant.id}
                          className="flex items-center justify-between gap-2"
                        >
                          <span className="text-sm flex-1 truncate">
                            {variant.name}
                          </span>
                          <span className="text-sm font-medium">
                            {currencySymbol}{variant.price}
                          </span>
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => handleSelect(product, variant)}
                          >
                            <PlusIcon className="size-4 mr-1" /> Add
                          </Button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
