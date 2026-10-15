"use client";

import { use } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  CheckCircle2,
  MessageCircle,
  FileText,
  ArrowRight,
} from "lucide-react";
import { useStorefrontPath } from "@/components/features/storefront/shared/StorefrontBaseProvider";

export default function OrderSendPage({
  params,
}: {
  params: Promise<{ storeSlug: string; orderId: string }>;
}) {
  const sp = useStorefrontPath();
  const { orderId } = use(params);
  const router = useRouter();

  return (
    <div className="py-12 px-4 flex items-center justify-center">
      <Card className="max-w-md w-full">
        <CardHeader className="text-center pb-2">
          <div className="mx-auto mb-4 bg-green-100 text-green-600 w-16 h-16 rounded-full flex items-center justify-center">
            <CheckCircle2 className="w-8 h-8" />
          </div>
          <CardTitle className="text-2xl font-bold text-foreground">
            Order Placed Successfully!
          </CardTitle>
          <p className="text-muted-foreground mt-2">
            Your order has been securely saved.
          </p>
        </CardHeader>
        <CardContent className="space-y-6 pt-4">
          <div className="space-y-3">
            <Button
              size="lg"
              className="w-full"
              style={{ backgroundColor: "#25D366", color: "#FFFFFF" }}
              onClick={() => {
                const url = sessionStorage.getItem(`waUrl_${orderId}`);
                if (url) {
                  window.location.href = url;
                } else {
                  // Fallback in case they opened this page directly
                  window.location.href = `https://wa.me/?text=${encodeURIComponent(`Hello, I have placed an order with ID: ${orderId}. Please check it.`)}`;
                }
              }}
            >
              <MessageCircle className="w-5 h-5 fill-current" />
              Send Order via WhatsApp
            </Button>

            <Button
              variant="outline"
              size="lg"
              className="w-full"
              onClick={() => router.push(sp(`/orders/${orderId}`))}
            >
              <FileText className="w-4 h-4" />
              View Invoice
            </Button>

            <Button
              variant="ghost"
              size="lg"
              className="w-full gap-2"
              onClick={() => router.push(sp())}
            >
              Return to Store
              <ArrowRight className="w-4 h-4" />
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
