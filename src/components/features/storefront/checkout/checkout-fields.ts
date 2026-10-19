import { type CheckoutField, CHECKOUT_FIELD_SECTION } from "@/types/storefront";

export interface ResolvedCheckoutField {
  enabled: boolean;
  required: boolean;
  label: string;
  placeholder: string | null;
}

export interface ResolvedCheckoutFields {
  name: ResolvedCheckoutField;
  phone: ResolvedCheckoutField;
  address: ResolvedCheckoutField;
  email: ResolvedCheckoutField;
  note: ResolvedCheckoutField;
  showCartItems: boolean;
}

const cleanLabel = (label?: string, fallback = "") =>
  (label || fallback).replace(/\s*\*+\s*$/, "");

/**
 * Maps the store's checkout field configuration to the fixed form slots.
 * The storefront receives only the enabled fields, so a field missing from
 * a non-empty list is turned off. A store with no configuration at all
 * (never seeded) gets the defaults below.
 */
export function resolveCheckoutFields(
  fieldsConfig: CheckoutField[],
): ResolvedCheckoutFields {
  const configured = fieldsConfig.length > 0;
  const byKey = (key: string) => fieldsConfig.find((f) => f.fieldKey === key);

  const slot = (
    field: CheckoutField | undefined,
    fallback: { enabled: boolean; required: boolean; label: string },
  ): ResolvedCheckoutField =>
    field
      ? {
          enabled: field.isEnabled,
          required: field.isRequired,
          label: cleanLabel(field.label, fallback.label),
          placeholder: field.placeholder ?? null,
        }
      : {
          enabled: configured ? false : fallback.enabled,
          required: configured ? false : fallback.required,
          label: fallback.label,
          placeholder: null,
        };

  const showCartItemsField = fieldsConfig.find(
    (field) =>
      field.fieldKey === "showCartItems" ||
      field.section === CHECKOUT_FIELD_SECTION.ITEMS,
  );

  return {
    name: slot(byKey("name"), { enabled: true, required: true, label: "Full Name" }),
    phone: slot(byKey("phone"), {
      enabled: true,
      required: true,
      label: "WhatsApp Phone Number",
    }),
    address: slot(byKey("address"), {
      enabled: false,
      required: false,
      label: "Delivery address",
    }),
    email: slot(byKey("email"), {
      enabled: true,
      required: false,
      label: "Email Address",
    }),
    note: slot(byKey("note"), {
      enabled: true,
      required: false,
      label: "Delivery Notes / Special Instructions",
    }),
    showCartItems: showCartItemsField?.isEnabled ?? false,
  };
}

/** Simulated bag contents shown when checkout renders inside the admin design preview iframe. */
export const MOCK_PREVIEW_ITEMS = [
  {
    productId: "preview-1",
    name: "Oversized Premium T-Shirt",
    variantName: "Color: Black / Size: L",
    price: 1250,
    quantity: 2,
    image: undefined,
    variantId: "var-1",
  },
  {
    productId: "preview-2",
    name: "Minimalist Leather Wallet",
    variantName: "Color: Tan Brown",
    price: 850,
    quantity: 1,
    image: undefined,
    variantId: "var-2",
  },
];
