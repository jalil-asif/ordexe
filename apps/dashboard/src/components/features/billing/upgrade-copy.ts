import {
  BadgeCheck,
  FileDown,
  FileUp,
  Globe,
  Image as ImageIcon,
  Images,
  Package,
  Search,
  Share2,
  Store,
  Users,
  type LucideIcon,
} from "lucide-react";

/**
 * What a plan feature does for the store, in words that lead with the job and
 * never with the plan: the upgrade dialog's title and line for it, and the
 * title is the banner's line too. Its icon marks the same feature in the
 * downgrade list. Numbers and prices are not here; the dialog reads them from
 * the plan catalog.
 */
export const UPGRADE_COPY: Record<string, { icon: LucideIcon; title: string; line: string }> = {
  "custom-domain": {
    icon: Globe,
    title: "Use your own domain",
    line: "Show your store at your own address instead of an Ordexe one.",
  },
  "branding-removal": {
    icon: BadgeCheck,
    title: "Hide the Ordexe badge",
    line: "Take the Ordexe badge off your storefront.",
  },
  "seo-branding-removal": {
    icon: Share2,
    title: "Remove SEO branding",
    line: "Use your own sharing image, and take “Ordexe” off your page titles and descriptions.",
  },
  seo: {
    icon: Search,
    title: "Set how your store looks on Google",
    line: "Choose your home page title and description, a sharing image and a favicon.",
  },
  "csv-export": {
    icon: FileDown,
    title: "Export to a spreadsheet",
    line: "Download your products, orders and customers as a CSV file.",
  },
  "csv-import": {
    icon: FileUp,
    title: "Import from a spreadsheet",
    line: "Add many products at once from a CSV file.",
  },
  "variant-images": {
    icon: Images,
    title: "Add a photo for each variant",
    line: "Show the right photo when a shopper picks a size or color.",
  },
  "product-images": {
    icon: ImageIcon,
    title: "Add more product photos",
    line: "Show shoppers a product from every side.",
  },
  "multiple-stores": {
    icon: Store,
    title: "Run more than one store",
    line: "Open another store from the same account.",
  },
  "max-staff-accounts": {
    icon: Users,
    title: "Add more staff accounts",
    line: "Give more people their own login to help run your store.",
  },
  "max-orders": {
    icon: Package,
    title: "See every order",
    line: "Orders past your plan's monthly limit are still taken, but locked until you upgrade.",
  },
};
