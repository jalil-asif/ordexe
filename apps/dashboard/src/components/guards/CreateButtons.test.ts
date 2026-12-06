import { createElement, type ComponentType } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { describe, expect, it, vi } from "vitest";
import { CategoriesHeader } from "@/components/features/categories/CategoriesHeader";
import { CustomersView } from "@/components/features/customers/CustomersView";
import { GettingStartedCard } from "@/components/features/dashboard/GettingStartedCard";
import { DeliveryOptionsView } from "@/components/features/delivery-options/DeliveryOptionsView";
import { DiscountsHeader } from "@/components/features/discounts/DiscountsHeader";
import { CreateOrderButton } from "@/components/features/orders/CreateOrderButton";
import { ProductsHeader } from "@/components/features/products/ProductsHeader";
import { createPermissions, PermissionsProvider } from "@/hooks/use-permissions";
import { Permission } from "@/lib/permissions";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ replace: () => {}, push: () => {} }),
  usePathname: () => "/admin/stores/store-public-id/customers",
  useSearchParams: () => new URLSearchParams(),
}));

const STORE = "store-public-id";

/** The store home's first-steps card, for a store with no product yet. */
const FirstSteps = ({ storePublicId }: { storePublicId: string }) =>
  createElement(GettingStartedCard, { storePublicId, hasProducts: false, storefrontUrl: null });

// The buttons that start something new, and the one permission each needs: the API refuses the create without it.
const buttons: { name: string; text: string; needs: Permission; component: ComponentType<{ storePublicId: string }> }[] = [
  { name: "products", text: "Add product", needs: Permission.PRODUCTS_CREATE, component: ProductsHeader },
  { name: "categories", text: "Add category", needs: Permission.CATEGORIES_CREATE, component: CategoriesHeader },
  { name: "discounts", text: "Create discount", needs: Permission.DISCOUNTS_CREATE, component: DiscountsHeader },
  { name: "orders", text: "Create order", needs: Permission.ORDERS_CREATE, component: CreateOrderButton },
  { name: "delivery options", text: "New Option", needs: Permission.DELIVERY_OPTIONS_CREATE, component: DeliveryOptionsView },
  { name: "customers", text: "Add customer", needs: Permission.CUSTOMERS_CREATE, component: CustomersView },
  { name: "the first steps: a product", text: "Add product", needs: Permission.PRODUCTS_CREATE, component: FirstSteps },
  { name: "the first steps: the storefront", text: "Customise", needs: Permission.DESIGN_SECTIONS_UPDATE, component: FirstSteps },
];

/** The screen part holding the button, as a member holding exactly these permissions gets it. */
function seenBy(granted: Permission[], component: ComponentType<{ storePublicId: string }>) {
  const content = createElement(component, { storePublicId: STORE });
  const permissions = createElement(PermissionsProvider, { value: createPermissions(granted) }, content);
  return renderToStaticMarkup(createElement(QueryClientProvider, { client: new QueryClient() }, permissions));
}

describe("the buttons that start something new", () => {
  it.each(buttons)("$name: \"$text\" shows for a member who has $needs", ({ text, needs, component }) => {
    expect(seenBy([needs], component)).toContain(text);
  });

  it.each(buttons)("$name: \"$text\" is hidden from a member who may read it but not create", ({ text, component }) => {
    // Reading the list is not creating: only the create permission shows the button.
    const readsOnly = [
      Permission.PRODUCTS_READ,
      Permission.CATEGORIES_READ,
      Permission.DISCOUNTS_READ,
      Permission.ORDERS_READ,
      Permission.DELIVERY_OPTIONS_READ,
      Permission.CUSTOMERS_READ,
      Permission.DESIGN_SECTIONS_READ,
    ];

    expect(seenBy(readsOnly, component)).not.toContain(text);
  });
});
