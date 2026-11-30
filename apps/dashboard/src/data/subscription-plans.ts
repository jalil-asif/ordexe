import type {
  SubscriptionFeature,
  SubscriptionPlan,
  SubscriptionPlanKey,
} from "@/types/subscription";

/**
 * The plans' words: feature names and descriptions, and each plan's pitch.
 * Prices and limits come from the API (`GET /billing/plans`, see
 * `usePlans`), so they can't drift from what the API enforces.
 */

export const SUBSCRIPTION_CURRENCY = {
  code: "BDT",
  symbol: "৳",
} as const;

/** The API encodes "no limit" as -1. */
export const UNLIMITED_LIMIT = -1;

export const SUBSCRIPTION_FEATURES: SubscriptionFeature[] = [
  {
    key: "max-orders",
    name: "Orders per month",
    category: "Store & Orders",
    type: "count",
    unit: { singular: "order per month", plural: "orders per month" },
    description: "Number of orders your store can accept each month.",
  },
  {
    key: "max-images",
    name: "Product images",
    category: "Store & Orders",
    type: "count",
    unit: { singular: "product image", plural: "product images" },
    description: "Total product images you can upload to your store.",
  },
  {
    key: "max-staff-accounts",
    name: "Staff accounts",
    category: "Store & Orders",
    type: "count",
    unit: { singular: "staff account", plural: "staff accounts" },
    description: "Team members who can manage your store with you.",
  },
  {
    key: "multiple-stores",
    name: "Multiple stores",
    category: "Store & Orders",
    type: "toggle",
    description: "Run more than one store from a single account.",
  },
  {
    key: "custom-domain",
    name: "Custom domain",
    category: "Store & Orders",
    type: "toggle",
    description: "Connect your own domain to your storefront.",
  },
  {
    key: "branding-removal",
    name: "Remove Ordexe branding",
    category: "Store & Orders",
    type: "toggle",
    description: "Hide the \"Powered by Ordexe\" badge from your storefront.",
  },
  {
    key: "csv-import-export",
    name: "CSV import & export",
    category: "Store & Orders",
    type: "toggle",
    description: "Bulk import and export products, orders and customers.",
  },
  {
    key: "whatsapp-automation",
    name: "WhatsApp automation",
    category: "Growth & Support",
    type: "toggle",
    description: "Send automated order updates to customers on WhatsApp.",
    comingSoon: true,
  },
  {
    key: "dedicated-account-manager",
    name: "Dedicated account manager",
    category: "Growth & Support",
    type: "toggle",
    description: "A named contact who helps you get the most out of Ordexe.",
  },
];

/** Each plan's pitch on the pricing cards; usePlans adds its prices and limits. */
export const PLAN_COPY: Record<
  SubscriptionPlanKey,
  Pick<SubscriptionPlan, "description" | "isPopular" | "cta">
> = {
  basic: {
    description: "For new sellers getting their first store online",
    cta: { label: "Start for free", href: "/signup" },
  },
  business: {
    description: "For growing businesses that need the full toolkit",
    isPopular: true,
    cta: { label: "Get started with Business", href: "/signup" },
  },
  ultimate: {
    description: "For larger teams that want a dedicated account manager",
    cta: { label: "Get started with Ultimate", href: "/signup" },
  },
};
