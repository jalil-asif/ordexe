"use client";

import { use } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@ordexe/ui/components/button";
import { Card, CardContent, CardHeader, CardTitle } from "@ordexe/ui/components/card";
import {
  CheckCircle2,
  MessageCircle,
  FileText,
  ArrowRight,
} from "lucide-react";
import { useStorefrontPath } from "@/components/features/storefront/shared/StorefrontBaseProvider";
import { usePublicOrder } from "@ordexe/shared/storefront-api/hooks";
import { formatMoney } from "@ordexe/shared/lib/format";
import { PAYMENT_METHOD_LABELS } from "@ordexe/shared/types/order";

/** The link saved at checkout, if this tab still has it. */
function savedWhatsAppUrl(orderId: string): string | null {
  try {
    return sessionStorage.getItem(`waUrl_${orderId}`);
  } catch {
    return null;
  }
}

export default function OrderSendPage({
  params,
}: {
  params: Promise<{ storeSlug: string; orderId: string }>;
}) {
  const sp = useStorefrontPath();
  const { storeSlug, orderId } = use(params);
  const router = useRouter();
  // Opened in a new tab or after the session was lost, the saved link is gone;
  // the order itself carries the same link.
  const { data: order, isLoading, isError } = usePublicOrder(storeSlug, orderId);
  const hasWhatsApp = isLoading || isError || Boolean(order?.whatsappUrl);

  return (
    <div className="py-12 px-4 flex items-center justify-center">
      <Card className="max-w-md w-full">
        <CardHeader className="text-center pb-2">
          <div className="mx-auto mb-4 bg-green-100 text-green-600 w-16 h-16 rounded-full flex items-center justify-center">
            <CheckCircle2 className="w-8 h-8" />
          </div>
          <CardTitle className="text-2xl font-bold text-foreground">
            Order placed
          </CardTitle>
          <p className="text-muted-foreground mt-2">
            {order
              ? `Order #${order.orderNumber.replace("ORD-", "")} · ${formatMoney(order.total, order.store.currency ?? undefined)}`
              : "Your order has been saved."}
          </p>
        </CardHeader>
        <CardContent className="space-y-6 pt-4">
          {hasWhatsApp && (
            <p className="text-sm text-center text-muted-foreground">
              Send it to the store on WhatsApp so they can confirm it with
              you.
            </p>
          )}

          {order && (
            <div className="rounded-xl border border-border bg-muted/40 p-4 space-y-3 text-sm">
              {order.customerAddress && (
                <div>
                  <p className="text-xs font-medium text-muted-foreground">
                    Delivering to
                  </p>
                  <p className="text-foreground whitespace-pre-line">
                    {order.customerAddress}
                  </p>
                </div>
              )}
              <div>
                <p className="text-xs font-medium text-muted-foreground">
                  Payment
                </p>
                <p className="text-foreground">
                  {PAYMENT_METHOD_LABELS[order.paymentMethod] ??
                    "Cash on delivery"}
                </p>
                {order.store.paymentInstructions && (
                  <p className="text-muted-foreground whitespace-pre-line">
                    {order.store.paymentInstructions}
                  </p>
                )}
              </div>
            </div>
          )}

          <div className="space-y-3">
            {hasWhatsApp ? (
              <Button
                size="lg"
                className="w-full"
                style={{ backgroundColor: "#25D366", color: "#FFFFFF" }}
                onClick={() => {
                  const url = savedWhatsAppUrl(orderId) || order?.whatsappUrl;
                  if (url) {
                    window.location.href = url;
                  } else {
                    toast.error(
                      isLoading
                        ? "One moment, getting your order ready..."
                        : "Couldn't open WhatsApp. Please view your invoice and share it with the store.",
                    );
                  }
                }}
              >
                <MessageCircle className="w-5 h-5 fill-current" />
                Send order on WhatsApp
              </Button>
            ) : (
              <p className="text-sm text-center text-muted-foreground">
                The store has your order and will be in touch.
              </p>
            )}

            <Button
              variant="outline"
              size="lg"
              className="w-full"
              onClick={() => router.push(sp(`/orders/${orderId}`))}
            >
              <FileText className="w-4 h-4" />
              View invoice
            </Button>

            <Button
              variant="ghost"
              size="lg"
              className="w-full gap-2"
              onClick={() => router.push(sp())}
            >
              Back to the store
              <ArrowRight className="w-4 h-4" />
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
