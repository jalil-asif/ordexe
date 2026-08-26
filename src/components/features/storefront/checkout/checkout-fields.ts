import {
  type CheckoutField,
  CHECKOUT_FIELD_TYPE,
  CHECKOUT_FIELD_SECTION,
} from "@/types/storefront";

export interface ResolvedCheckoutField {
  enabled: boolean;
  required: boolean;
  label: string;
}

export interface ResolvedCheckoutFields {
  name: ResolvedCheckoutField;
  phone: ResolvedCheckoutField;
  email: ResolvedCheckoutField;
  note: ResolvedCheckoutField;
  showCartItems: boolean;
}

const cleanLabel = (label?: string, fallback = "") =>
  (label || fallback).replace(/\s*\*+\s*$/, "");

/** Maps the store's checkout field configuration to the fixed form slots. */
export function resolveCheckoutFields(
  fieldsConfig: CheckoutField[],
): ResolvedCheckoutFields {
  const nameField = fieldsConfig.find(
    (field) =>
      field.fieldKey === "name" ||
      (field.fieldType === CHECKOUT_FIELD_TYPE.TEXT && field.label?.toLowerCase().includes("name")),
  );
  const phoneField = fieldsConfig.find(
    (field) => field.fieldKey === "phone" || field.fieldType === CHECKOUT_FIELD_TYPE.PHONE,
  );
  const emailField = fieldsConfig.find(
    (field) => field.fieldKey === "email" || field.fieldType === CHECKOUT_FIELD_TYPE.EMAIL,
  );
  const noteField = fieldsConfig.find(
    (field) => field.fieldKey === "note" || field.fieldType === CHECKOUT_FIELD_TYPE.TEXTAREA,
  );
  const showCartItemsField = fieldsConfig.find(
    (field) => field.fieldKey === "showCartItems" || field.section === CHECKOUT_FIELD_SECTION.ITEMS,
  );

  return {
    name: {
      enabled: nameField?.isEnabled ?? true,
      required: nameField?.isRequired ?? true,
      label: cleanLabel(nameField?.label, "Full Name"),
    },
    phone: {
      enabled: phoneField?.isEnabled ?? true,
      required: phoneField?.isRequired ?? true,
      label: cleanLabel(phoneField?.label, "WhatsApp Phone Number"),
    },
    email: {
      enabled: emailField?.isEnabled ?? true,
      required: emailField?.isRequired ?? false,
      label: cleanLabel(emailField?.label, "Email Address"),
    },
    note: {
      enabled: noteField?.isEnabled ?? true,
      required: noteField?.isRequired ?? false,
      label: cleanLabel(
        noteField?.label,
        "Delivery Notes / Special Instructions",
      ),
    },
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
