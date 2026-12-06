/**
 * Every permission the API knows, with the same names and values as ordexe-api:
 * src/common/rbac/permissions.enum.ts. Who holds which is never written here:
 * the API sends the signed-in member's list, and `useCan(Permission.PRODUCTS_DELETE)`
 * asks it. When the API adds a permission the dashboard needs, add it here, same name.
 */
export enum Permission {
  // Products
  PRODUCTS_CREATE = "products.create",
  PRODUCTS_READ = "products.read",
  PRODUCTS_UPDATE = "products.update",
  PRODUCTS_DELETE = "products.delete",

  // Categories
  CATEGORIES_CREATE = "categories.create",
  CATEGORIES_READ = "categories.read",
  CATEGORIES_UPDATE = "categories.update",
  CATEGORIES_DELETE = "categories.delete",

  // Tags (products' and customers')
  TAGS_READ = "tags.read",

  // Orders
  ORDERS_CREATE = "orders.create",
  ORDERS_READ = "orders.read",
  ORDERS_UPDATE = "orders.update",
  ORDERS_DELETE = "orders.delete",

  // Customers
  CUSTOMERS_CREATE = "customers.create",
  CUSTOMERS_READ = "customers.read",
  CUSTOMERS_UPDATE = "customers.update",
  CUSTOMERS_DELETE = "customers.delete",

  // Discounts
  DISCOUNTS_CREATE = "discounts.create",
  DISCOUNTS_READ = "discounts.read",
  DISCOUNTS_UPDATE = "discounts.update",
  DISCOUNTS_DELETE = "discounts.delete",

  // Delivery options
  DELIVERY_OPTIONS_CREATE = "delivery-options.create",
  DELIVERY_OPTIONS_READ = "delivery-options.read",
  DELIVERY_OPTIONS_UPDATE = "delivery-options.update",
  DELIVERY_OPTIONS_DELETE = "delivery-options.delete",

  // Media
  MEDIA_UPLOAD = "media.upload",

  // Store
  STORES_READ = "stores.read",
  STORES_UPDATE = "stores.update",
  STORES_DELETE = "stores.delete",

  // Team members
  MEMBERS_READ = "members.read",
  MEMBERS_UPDATE = "members.update",
  MEMBERS_REMOVE = "members.remove",

  // Invitations
  INVITES_READ = "invites.read",
  INVITES_CREATE = "invites.create",
  INVITES_REVOKE = "invites.revoke",

  // Storefront design - sections
  DESIGN_SECTIONS_READ = "design.sections.read",
  DESIGN_SECTIONS_UPDATE = "design.sections.update",

  // Storefront design - menus
  DESIGN_MENUS_READ = "design.menus.read",
  DESIGN_MENUS_UPDATE = "design.menus.update",

  // Storefront design - appearance
  DESIGN_APPEARANCE_READ = "design.appearance.read",
  DESIGN_APPEARANCE_UPDATE = "design.appearance.update",

  // Storefront design - checkout fields
  DESIGN_CHECKOUT_FIELDS_READ = "design.checkout-fields.read",
  DESIGN_CHECKOUT_FIELDS_UPDATE = "design.checkout-fields.update",

  // CSV bulk import / export (export: admin only; also a plan feature)
  CSV_IMPORT = "csv.import",
  CSV_EXPORT = "csv.export",

  // Billing & subscription (admin role only)
  BILLING_READ = "billing.read",
  BILLING_MANAGE = "billing.manage",
}
