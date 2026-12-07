"use client";

import { useState } from "react";
import { toast } from "sonner";
import { useQueryClient } from "@tanstack/react-query";
import { CheckCircleIcon, TagIcon } from "lucide-react";
import { Button } from "@ordexe/ui/components/button";
import { Card, CardContent } from "@ordexe/ui/components/card";
import { Input } from "@ordexe/ui/components/input";
import { Label } from "@ordexe/ui/components/label";
import { formatMoney } from "@ordexe/shared/lib/format";
import {
  cartQuoteKey,
  useValidateDiscountCode,
} from "@ordexe/shared/storefront-api/hooks";
import type { CartQuotePayload } from "@ordexe/shared/storefront-api/public";

/** The discount the order will get, as quoted by the server. */
export interface AppliedDiscount {
  /** Null for an automatic discount. */
  code: string | null;
  title?: string;
  discountAmount: number;
  isFreeDelivery: boolean;
  automatic: boolean;
}

interface DiscountCodeCardProps {
  storeSlug: string;
  currency: string;
  items: CartQuotePayload["items"];
  appliedDiscount: AppliedDiscount | null;
  /** Why the server quote failed: an item or the applied code. */
  notice?: string;
  onApply: (code: string) => void;
  onRemove: () => void;
}

export function DiscountCodeCard({
  storeSlug,
  currency,
  items,
  appliedDiscount,
  notice,
  onApply,
  onRemove,
}: DiscountCodeCardProps) {
  const [discountCode, setDiscountCode] = useState("");
  const queryClient = useQueryClient();

  // A code the server can't use comes back as an error, so an answer is a code that works.
  const validateMutation = useValidateDiscountCode(storeSlug, {
    onSuccess: (quote) => {
      const code = quote.discount?.code;
      if (!code) return;
      // This answer is the quote the form asks for once the code is applied:
      // keep it there, so applying a code is one request, not two.
      queryClient.setQueryData(cartQuoteKey(storeSlug, { code, items }), quote);
      onApply(code);
      setDiscountCode("");
      toast.success("Discount code applied!");
    },
    onError: (err) => {
      toast.error(err.message || "This discount code can't be used");
    },
  });

  const codeApplied = appliedDiscount && !appliedDiscount.automatic;

  return (
    <Card>
      <CardContent>
        <Label htmlFor="coupon" className="mb-2">
          <TagIcon className="size-4 text-primary" />
          Have a Discount Coupon?
        </Label>
        {codeApplied ? (
          <div className="flex items-center justify-between p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-700 dark:text-emerald-300">
            <div className="flex items-center gap-2 text-sm font-semibold">
              <CheckCircleIcon className="size-5 shrink-0" />
              <span>
                {appliedDiscount.code} applied!
                {appliedDiscount.isFreeDelivery
                  ? " (Free delivery)"
                  : ` (-${formatMoney(appliedDiscount.discountAmount, currency)})`}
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
                validateMutation.mutate({ code: discountCode.trim(), items })
              }
              disabled={
                !discountCode.trim() ||
                items.length === 0 ||
                validateMutation.isPending
              }
              variant="secondary"
            >
              Apply
            </Button>
          </div>
        )}
        {notice && (
          <p className="mt-2 text-xs font-medium text-destructive">{notice}</p>
        )}
      </CardContent>
    </Card>
  );
}
