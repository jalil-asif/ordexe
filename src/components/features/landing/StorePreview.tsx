import {
  Footprints,
  Gem,
  Search,
  Shirt,
  ShoppingBag,
  Watch,
  type LucideIcon,
} from "lucide-react";

interface PreviewProduct {
  name: string;
  price: string;
  icon: LucideIcon;
  tint: string;
  soldOut?: boolean;
}

const CATEGORIES = ["All", "Clothing", "Shoes", "Accessories"];

const PRODUCTS: PreviewProduct[] = [
  { name: "Cotton panjabi", price: "৳1,450", icon: Shirt, tint: "bg-sky-500/10 text-sky-600" },
  { name: "Leather sandals", price: "৳900", icon: Footprints, tint: "bg-amber-500/10 text-amber-600" },
  { name: "Classic watch", price: "৳2,800", icon: Watch, tint: "bg-emerald-500/10 text-emerald-600", soldOut: true },
  { name: "Silver ring", price: "৳650", icon: Gem, tint: "bg-rose-500/10 text-rose-600" },
];

/**
 * A still, illustrative store screen for the hero phone: what a shopper
 * sees on an Ordexe storefront, built from markup so it always matches the
 * product and follows the theme.
 */
export function StorePreview() {
  return (
    <div className="relative h-full w-full bg-background text-foreground pt-12 flex flex-col">
      <div className="flex items-center justify-between px-4 pb-3">
        <div className="flex items-center gap-2">
          <span className="size-7 rounded-full bg-primary text-primary-foreground text-xs font-bold flex items-center justify-center">
            R
          </span>
          <span className="text-sm font-semibold">Rongdhonu Fashion</span>
        </div>
        <ShoppingBag className="size-4 text-muted-foreground" />
      </div>

      <div className="mx-4 mb-3 flex items-center gap-2 rounded-full bg-subtle px-3 py-2 text-[11px] text-muted-foreground">
        <Search className="size-3" />
        Search products
      </div>

      <div className="flex gap-1.5 px-4 pb-3">
        {CATEGORIES.map((category, index) => (
          <span
            key={category}
            className={
              index === 0
                ? "rounded-full bg-foreground px-2.5 py-1 text-[10px] font-medium text-background"
                : "rounded-full border border-border px-2.5 py-1 text-[10px] text-muted-foreground"
            }
          >
            {category}
          </span>
        ))}
      </div>

      <div className="grid grid-cols-2 gap-3 px-4">
        {PRODUCTS.map((product) => (
          <div key={product.name} className="space-y-1.5">
            <div
              className={`relative aspect-square rounded-xl flex items-center justify-center ${product.tint}`}
            >
              <product.icon className="size-10 stroke-[1.25]" />
              {product.soldOut && (
                <span className="absolute left-1.5 top-1.5 rounded-full bg-background/90 px-1.5 py-0.5 text-[9px] font-medium text-muted-foreground">
                  Sold out
                </span>
              )}
            </div>
            <p className="text-[11px] font-medium leading-tight">{product.name}</p>
            <p className="text-[11px] font-mono font-semibold text-primary">
              {product.price}
            </p>
          </div>
        ))}
      </div>

      <div className="mt-auto p-4 pb-6">
        <div className="flex items-center justify-between rounded-full bg-primary px-4 py-3 text-xs font-semibold text-primary-foreground">
          <span>View bag · 2 items</span>
          <span className="font-mono">৳2,350</span>
        </div>
      </div>
    </div>
  );
}

/** The order as it lands in the merchant's WhatsApp. */
export function WhatsAppOrderBubble() {
  return (
    <div className="w-60 rounded-2xl rounded-tl-sm bg-card p-3 shadow-lg ring-1 ring-border text-xs">
      <div className="mb-1.5 flex items-center gap-1.5 text-[10px] font-semibold text-emerald-600">
        <span className="size-1.5 rounded-full bg-emerald-500" />
        WhatsApp · New order
      </div>
      <p className="font-semibold text-foreground">Order ORD-1001</p>
      <p className="text-muted-foreground">1 × Cotton panjabi · ৳1,450</p>
      <p className="text-muted-foreground">1 × Leather sandals · ৳900</p>
      <p className="mt-1 font-semibold text-foreground">Total ৳2,350</p>
    </div>
  );
}
