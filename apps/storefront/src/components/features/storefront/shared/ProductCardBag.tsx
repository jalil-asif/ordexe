"use client";

import { useState, type MouseEvent } from "react";
import { CheckIcon, PlusIcon, ShoppingCart } from "lucide-react";
import { Badge } from "@ordexe/ui/components/badge";
import { Button } from "@ordexe/ui/components/button";
import { SUCCESS_COLOR } from "@ordexe/shared/lib/constants";
import {
  STOREFRONT_SECTION_LAYOUT,
  type StorefrontSectionLayout,
} from "@ordexe/shared/types/storefront";
import {
  useCartStore,
  useStoreCartItems,
  type CartItem,
} from "@/store/use-cart-store";

/** "N in bag" on a product's picture: the bag lives in this browser. */
export function InBagBadge({
  storeSlug,
  productId,
  layout,
}: {
  storeSlug: string;
  productId: string;
  layout: StorefrontSectionLayout;
}) {
  const items = useStoreCartItems(storeSlug);
  const qty = items
    .filter((i) => i.productId === productId)
    .reduce((sum, i) => sum + i.quantity, 0);
  if (qty === 0) return null;

  return layout === STOREFRONT_SECTION_LAYOUT.LIST ? (
    <Badge
      variant="secondary"
      className="absolute top-1 right-1 px-1.5 py-0 text-[10px] font-mono font-semibold"
    >
      {qty}
    </Badge>
  ) : (
    <Badge
      variant="secondary"
      className="absolute top-2 right-2 px-1.5 py-0.5 text-xs font-mono font-semibold"
    >
      {qty} in bag
    </Badge>
  );
}

/** The card is a link: this button adds the line to the bag instead of opening it. */
export function AddToBagButton({
  line,
  layout,
  color,
}: {
  line: Omit<CartItem, "quantity">;
  layout: StorefrontSectionLayout;
  color: string;
}) {
  const addItem = useCartStore((state) => state.addItem);
  const [addedEffect, setAddedEffect] = useState(false);
  const isList = layout === STOREFRONT_SECTION_LAYOUT.LIST;

  const handleAddToCart = (e: MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    addItem(line);
    setAddedEffect(true);
    setTimeout(() => setAddedEffect(false), 600);
  };

  return (
    <Button
      onClick={handleAddToCart}
      size="sm"
      className="gap-1 shrink-0"
      style={{
        backgroundColor: addedEffect ? SUCCESS_COLOR : color,
        color: "#FFFFFF",
      }}
    >
      {addedEffect ? (
        <>
          <CheckIcon className="size-4 animate-in zoom-in" />
          {isList && <span>Added</span>}
        </>
      ) : (
        <>
          {isList ? (
            <PlusIcon className="size-4" />
          ) : (
            <ShoppingCart className="size-4" />
          )}
          <span>Add</span>
        </>
      )}
    </Button>
  );
}
