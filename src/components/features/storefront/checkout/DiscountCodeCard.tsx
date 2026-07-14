"use client";

import { useState } from "react";
import { toast } from "sonner";
import { CheckCircleIcon, TagIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useValidateDiscountCode } from "@/hooks/use-storefront";

export interface AppliedDiscount {
  code: string;
  discountAmount: number;
}

interface DiscountCodeCardProps {
  storeSlug: string;
  currency: string;
  subtotal: number;
  itemsCount: number;
  appliedDiscount: AppliedDiscount | null;
  onApply: (discount: AppliedDiscount) => void;
  onRemove: () => void;
}

export function DiscountCodeCard({
  storeSlug,
  currency,
  subtotal,
  itemsCount,
  appliedDiscount,
  onApply,
  onRemove,
}: DiscountCodeCardProps) {
  const [discountCode, setDiscountCode] = useState("");

  const validateMutation = useValidateDiscountCode(storeSlug, {
    onSuccess: (data) => {
      onApply({
        code: discountCode.trim().toUpperCase(),
        discountAmount: data.discountAmount || 0,
      });
      toast.success("Discount code applied!");
    },
    onError: (err) => {
      toast.error(err.message || "Invalid or expired discount code");
    },
  });

  return (
    <Card>
      <CardContent>
        <Label htmlFor="coupon" className="mb-2">
          <TagIcon className="size-4 text-primary" />
          Have a Discount Coupon?
        </Label>
        {appliedDiscount ? (
          <div className="flex items-center justify-between p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-700 dark:text-emerald-300">
            <div className="flex items-center gap-2 text-sm font-semibold">
              <CheckCircleIcon className="size-5 shrink-0" />
              <span>
                {appliedDiscount.code} applied! (-
                {appliedDiscount.discountAmount.toLocaleString()} {currency})
              </span>
            </div>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={onRemove}
              className="text-xs hover:bg-transparent text-destructive font-semibold"
            >
              Remove
            </Button>
          </div>
        ) : (
          <div className="flex items-center gap-2">
            <Input
              id="coupon"
              value={discountCode}
              onChange={(e) => setDiscountCode(e.target.value)}
              placeholder="Enter coupon code..."
              className="uppercase font-mono text-sm flex-1 bg-background"
            />
            <Button
              type="button"
              onClick={() =>
                validateMutation.mutate({
                  code: discountCode.trim(),
                  subtotal,
                  itemsCount,
                })
              }
              disabled={!discountCode.trim() || validateMutation.isPending}
              variant="secondary"
            >
              Apply
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
