"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { ArrowLeft, Check, Plus } from "lucide-react";
import { Button } from "@ordexe/ui/components/button";
import { useCreateAdminOrder, useUpdateAdminOrder } from "@/hooks/use-orders";
import {
  ORDER_STATUS,
  type Order,
} from "@ordexe/shared/types/order";
import { DELIVERY_OPTION_TYPE, type DeliveryOption } from "@ordexe/shared/types/storefront";
import { usePlanLimitHandler } from "@/hooks/use-plan-limit-handler";
import {
  CheckoutForm,
  type CheckoutFormValues,
  type CheckoutLineItem,
  type CheckoutSubmitPayload,
} from "@ordexe/commerce/checkout/CheckoutForm";
import {
  AdminProductSearchDialog,
  type SelectedProductItem,
} from "./AdminProductSearchDialog";

interface AdminOrderFormProps {
  storePublicId: string;
  storeSlug: string;
  /** Edit this order; without it the form creates a new one. */
  initialOrder?: Order;
  /** New order: start with a known customer's details. */
  prefillCustomer?: Pick<
    CheckoutFormValues,
    "customerName" | "customerPhone" | "customerEmail" | "customerAddress"
  >;
}

// Each line keeps its order item (itemId), so the API keeps its product and
// variant even if they were deleted since.
function orderItems(order?: Order): CheckoutLineItem[] {
  return (order?.items ?? []).map((i) => ({
    productId: i.productPublicId ?? "",
    variantId: i.variantPublicId || undefined,
    itemId: i.publicId,
    name: i.productName,
    variantName: i.variantName || undefined,
    price: Number(i.unitPrice),
    quantity: i.quantity,
    image: i.productImage || undefined,
  }));
}

function orderDelivery(order?: Order): DeliveryOption | null {
  if (!order?.deliveryOptionId) return null;
  // Just enough of the option for the delivery card to show it selected.
  return {
    id: order.deliveryOptionId,
    publicId: order.deliveryOptionPublicId ?? "",
    name: order.deliveryOptionName || "",
    price: order.deliveryFee.toString(),
    type: order.deliveryOptionType ?? DELIVERY_OPTION_TYPE.DELIVERY,
  } as DeliveryOption;
}

/** The dashboard's create and edit order form, on top of the shared checkout form. */
export function AdminOrderForm({
  storePublicId,
  storeSlug,
  initialOrder,
  prefillCustomer,
}: AdminOrderFormProps) {
  const router = useRouter();
  const [items, setItems] = useState<CheckoutLineItem[]>(() =>
    orderItems(initialOrder),
  );

  const createOrder = useCreateAdminOrder(storePublicId);
  const handlePlanLimit = usePlanLimitHandler(storePublicId);
  const updateOrder = useUpdateAdminOrder(storePublicId, initialOrder?.publicId ?? "");

  const addItem = (selected: SelectedProductItem) => {
    setItems((prev) => {
      const existing = prev.find(
        (i) =>
          i.productId === selected.product.publicId &&
          i.variantId === selected.variant?.publicId,
      );
      if (existing) {
        return prev.map((i) =>
          i === existing
            ? { ...i, quantity: i.quantity + selected.quantity }
            : i,
        );
      }
      return [
        ...prev,
        {
          productId: selected.product.publicId,
          variantId: selected.variant?.publicId,
          name: selected.product.name,
          variantName: selected.variant?.name,
          price: selected.variant?.price ?? selected.product.price,
          quantity: selected.quantity,
          image: selected.product.images?.[0]?.url,
        },
      ];
    });
  };

  const save = (form: CheckoutSubmitPayload) => {
    if (initialOrder) {
      // No status: it changes only on the order page, so a stale one can't undo a cancel.
      updateOrder.mutate(form, {
        onSuccess: () => {
          toast.success("Order updated successfully");
          router.push(`/admin/stores/${storePublicId}/orders/${initialOrder.publicId}`);
        },
        onError: (err) => {
          toast.error(err.message || "Failed to update order");
        },
      });
    } else {
      createOrder.mutate({ ...form, status: ORDER_STATUS.PENDING }, {
        onSuccess: () => {
          toast.success("Order Created successfully");
          router.push(`/admin/stores/${storePublicId}/orders`);
        },
        onError: (err) => {
          // The month's orders ran out while the form was open.
          if (handlePlanLimit(err)) return;
          toast.error(err.message || "Failed to create order");
        },
      });
    }
  };

  const isSaving = createOrder.isPending || updateOrder.isPending;
  const submitLabel = initialOrder
    ? updateOrder.isPending
      ? "Updating..."
      : "Update Order"
    : createOrder.isPending
      ? "Creating..."
      : "Create Order";

  return (
    <CheckoutForm
      storeSlug={storeSlug}
      items={items}
      alwaysShowItems
      initialValues={{
        customerName:
          initialOrder?.customerName || prefillCustomer?.customerName || "",
        customerPhone:
          initialOrder?.customerPhone || prefillCustomer?.customerPhone || "",
        customerEmail:
          initialOrder?.customerEmail || prefillCustomer?.customerEmail || "",
        customerAddress:
          initialOrder?.customerAddress ||
          prefillCustomer?.customerAddress ||
          "",
        note: initialOrder?.note || "",
        deliveryOptionId: initialOrder?.deliveryOptionPublicId || undefined,
      }}
      initialDelivery={orderDelivery(initialOrder)}
      orderDiscount={
        initialOrder
          ? {
              code: initialOrder.discountCode ?? null,
              amount: Number(initialOrder.discountAmount) || 0,
            }
          : undefined
      }
      header={
        <div className="flex items-center justify-between gap-4 pb-2">
          <div className="flex items-center gap-3">
            <Button
              onClick={() => router.back()}
              type="button"
              variant="ghost"
              size="icon"
              aria-label="Back"
              className="size-9 cursor-pointer -ml-2"
            >
              <ArrowLeft className="size-5" />
            </Button>
            <h1 className="text-xl truncate font-heading font-bold tracking-tight text-foreground">
              {initialOrder ? "Update order" : "Create order"}
            </h1>
          </div>

          <AdminProductSearchDialog storePublicId={storePublicId} onSelect={addItem}>
            <Button
              type="button"
              size="sm"
              className="cursor-pointer shadow-sm px-5 font-medium"
            >
              <Plus />
              Add Products
            </Button>
          </AdminProductSearchDialog>
        </div>
      }
      emptyItems={
        <div className="rounded-2xl border border-dashed border-border bg-card p-8 text-center text-sm text-muted-foreground">
          <p className="mb-4">No items added to the order yet.</p>
          <AdminProductSearchDialog storePublicId={storePublicId} onSelect={addItem}>
            <Button type="button" variant="secondary">
              Browse Products
            </Button>
          </AdminProductSearchDialog>
        </div>
      }
      submitLabel={submitLabel}
      submitIcon={<Check />}
      isSubmitting={isSaving}
      className="px-0"
      onSubmit={save}
    />
  );
}
