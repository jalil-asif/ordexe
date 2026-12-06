"use client";

import Link from "next/link";
import { toast } from "sonner";
import { Check, Copy, Package, Palette, Share2 } from "lucide-react";
import { Button } from "@ordexe/ui/components/button";
import { Card, CardContent, CardHeader, CardTitle } from "@ordexe/ui/components/card";
import { cn } from "@ordexe/ui/lib/utils";
import { Can } from "@/components/guards/Access";
import { Permission } from "@/lib/permissions";

/** Shown until the store's first order: the steps that lead to one. */
export function GettingStartedCard({
  storePublicId,
  hasProducts,
  storefrontUrl,
}: {
  storePublicId: string;
  hasProducts: boolean;
  storefrontUrl: string | null;
}) {
  const base = `/admin/stores/${storePublicId}`;

  const copyLink = async () => {
    if (!storefrontUrl) return;
    try {
      await navigator.clipboard.writeText(storefrontUrl);
      toast.success("Store link copied");
    } catch {
      toast.error("Couldn't copy the link");
    }
  };

  const steps = [
    {
      icon: Package,
      title: "Add your first product",
      detail: "Photos, price and stock",
      done: hasProducts,
      action: hasProducts ? (
        <Button size="sm" variant="ghost" asChild>
          <Link href={`${base}/products`}>View</Link>
        </Button>
      ) : (
        <Can permission={Permission.PRODUCTS_CREATE}>
          <Button size="sm" asChild>
            <Link href={`${base}/products/new`}>Add product</Link>
          </Button>
        </Can>
      ),
    },
    {
      icon: Palette,
      title: "Make the storefront yours",
      detail: "Logo, colours, banner and sections",
      done: false,
      action: (
        <Can permission={Permission.DESIGN_SECTIONS_UPDATE}>
          <Button size="sm" variant="outline" asChild>
            <Link href={`${base}/website/storefront`}>Customise</Link>
          </Button>
        </Can>
      ),
    },
    {
      icon: Share2,
      title: "Share your store link",
      detail: "Post it on WhatsApp, Facebook and Instagram",
      done: false,
      action: (
        <Button
          size="sm"
          variant="outline"
          onClick={copyLink}
          disabled={!storefrontUrl}
          className="gap-1.5"
        >
          <Copy className="size-3.5" />
          Copy link
        </Button>
      ),
    },
  ];

  return (
    <Card className="gap-4">
      <CardHeader>
        <CardTitle>Get ready for your first order</CardTitle>
        <p className="text-sm text-muted-foreground">
          Three steps and your store is ready to sell.
        </p>
      </CardHeader>
      <CardContent>
        <ol className="divide-y divide-border">
          {steps.map(({ icon: Icon, title, detail, done, action }) => (
            <li
              key={title}
              className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0"
            >
              <div className="flex min-w-0 items-center gap-3">
                <div
                  className={cn(
                    "shrink-0 rounded-lg p-2",
                    done
                      ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
                      : "bg-primary/10 text-primary",
                  )}
                >
                  {done ? <Check className="size-4" /> : <Icon className="size-4" />}
                </div>
                <div className="min-w-0">
                  <p
                    className={cn(
                      "text-sm font-semibold",
                      done && "text-muted-foreground line-through",
                    )}
                  >
                    {title}
                  </p>
                  <p className="truncate text-xs text-muted-foreground">
                    {detail}
                  </p>
                </div>
              </div>
              <div className="shrink-0">{action}</div>
            </li>
          ))}
        </ol>
      </CardContent>
    </Card>
  );
}
