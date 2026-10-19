import type {
  SubscriptionFeature,
  SubscriptionPlan,
} from "@/types/subscription";

/**
 * Subscription plan catalog.
 *
 * Source of truth is the API seeder:
 * `ordexe-api/src/database/seeders/subscription-plans.seeder.ts`.
 * The API does not expose a public plans endpoint yet, so the catalog is
 * mirrored here. Update both places together.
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
    key: "local-payments",
    name: "Local payment methods",
    category: "Payments",
    type: "toggle",
    description:
      "Customers pay you directly by bKash, Nagad or cash on delivery; you mark orders paid.",
  },
  {
    key: "card-payments",
    name: "Card payments",
    category: "Payments",
    type: "toggle",
    description: "Accept Visa, Mastercard and other card payments online.",
    comingSoon: true,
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

export const SUBSCRIPTION_PLANS: SubscriptionPlan[] = [
  {
    key: "basic",
    name: "Basic",
    description: "For new sellers getting their first store online",
    prices: [{ billingCycle: "monthly", unitPrice: 0 }],
    features: {
      "max-orders": { limit: 50 },
      "max-images": { limit: 20 },
      "local-payments": { enabled: true },
      "card-payments": { enabled: false },
      "custom-domain": { enabled: false },
      "whatsapp-automation": { enabled: false },
      "branding-removal": { enabled: false },
      "multiple-stores": { enabled: false },
      "max-staff-accounts": { limit: 1 },
      "dedicated-account-manager": { enabled: false },
      "csv-import-export": { enabled: false },
    },
    cta: { label: "Start for free", href: "/signup" },
  },
  {
    key: "business",
    name: "Business",
    description: "For growing businesses that need the full toolkit",
    prices: [
      { billingCycle: "monthly", unitPrice: 1999 },
      { billingCycle: "yearly", unitPrice: 17988 },
    ],
    features: {
      "max-orders": { limit: UNLIMITED_LIMIT },
      "max-images": { limit: UNLIMITED_LIMIT },
      "local-payments": { enabled: true },
      "card-payments": { enabled: true },
      "custom-domain": { enabled: true },
      "whatsapp-automation": { enabled: true },
      "branding-removal": { enabled: true },
      "multiple-stores": { enabled: true },
      "max-staff-accounts": { limit: 5 },
      "dedicated-account-manager": { enabled: false },
      "csv-import-export": { enabled: true },
    },
    isPopular: true,
    cta: { label: "Get started with Business", href: "/signup" },
  },
  {
    key: "enterprise",
    name: "Enterprise",
    description: "For large teams with custom requirements",
    prices: [{ billingCycle: "monthly", unitPrice: null }],
    features: {
      "max-orders": { limit: UNLIMITED_LIMIT },
      "max-images": { limit: UNLIMITED_LIMIT },
      "local-payments": { enabled: true },
      "card-payments": { enabled: true },
      "custom-domain": { enabled: true },
      "whatsapp-automation": { enabled: true },
      "branding-removal": { enabled: true },
      "multiple-stores": { enabled: true },
      "max-staff-accounts": { limit: UNLIMITED_LIMIT },
      "dedicated-account-manager": { enabled: true },
      "csv-import-export": { enabled: true },
    },
    cta: { label: "Contact sales", href: "/contact" },
  },
];
