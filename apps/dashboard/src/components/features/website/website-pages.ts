import { Permission } from "@/lib/permissions";

/** The website's pages: the tabs over them and the sidebar's links, each shown to whoever may read it. */
export const WEBSITE_PAGES: { label: string; segment: string; read: Permission }[] = [
  { label: "Storefront", segment: "storefront", read: Permission.DESIGN_SECTIONS_READ },
  { label: "Checkout", segment: "checkout", read: Permission.DESIGN_CHECKOUT_FIELDS_READ },
  { label: "Appearance", segment: "appearance", read: Permission.DESIGN_APPEARANCE_READ },
  { label: "Menu", segment: "menu", read: Permission.DESIGN_MENUS_READ },
];
