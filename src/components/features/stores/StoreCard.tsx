"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Copy, Check, ChevronRight } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { toast } from "sonner";
import type { Store } from "@/types/store";
import { getBrandColor } from "@/lib/utils";

interface StoreCardProps {
  store: Store;
}

export function StoreCard({ store }: StoreCardProps) {
  const [copied, setCopied] = useState(false);

  const safeBrandColor = getBrandColor(store.brandColor);
  const brandLogo = store?.storeLogo || store?.logo;

  const handleCopyLink = (e: React.MouseEvent) => {
    e.stopPropagation();
    e.preventDefault();
    navigator.clipboard.writeText(`ordexe.app/${store.slug}`);
    setCopied(true);
    toast.success("Link copied", {
      description: `ordexe.app/${store.slug} copied to clipboard.`,
    });
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <Link
      href={`/admin/stores/${store.id}`}
      className="group flex items-center justify-between p-4 rounded-xl border border-border/60 bg-card hover:border-primary/40 hover:shadow-sm hover:bg-muted/20 transition-all duration-200 cursor-pointer"
    >
      <div className="flex items-center gap-4 min-w-0">
        <Avatar className="size-12 rounded-xl shrink-0 shadow-sm transition-transform duration-200">
          <AvatarImage
            src={brandLogo ?? undefined}
            alt={store.name}
            className="object-cover"
          />
          <AvatarFallback
            className="rounded-xl font-heading font-bold text-lg text-white"
            style={{ backgroundColor: safeBrandColor }}
          >
            {store.name ? store.name.substring(0, 2).toUpperCase() : "ST"}
          </AvatarFallback>
        </Avatar>
        <div className="min-w-0 flex-1">
          <h3 className="font-heading font-semibold text-base truncate tracking-tight text-foreground transition-colors group-hover:text-primary">
            {store.name}
          </h3>
          <div className="flex items-center gap-1.5 mt-0.5">
            <span className="text-xs font-mono text-muted-foreground truncate">
              ordexe.app/{store.slug}
            </span>
            <button
              type="button"
              onClick={handleCopyLink}
              aria-label="Copy store link"
              className="p-1 rounded-md text-muted-foreground hover:text-foreground hover:bg-muted/80 transition-colors cursor-pointer shrink-0"
            >
              {copied ? (
                <Check className="size-3 text-emerald-500" />
              ) : (
                <Copy className="size-3 opacity-70" />
              )}
            </button>
          </div>
        </div>
      </div>
      <div className="flex items-center gap-4 pl-4 shrink-0">
        <div className="hidden sm:flex items-center gap-1.5">
          <span className="size-2 rounded-full bg-emerald-500 animate-pulse" />
          <span className="text-xs text-muted-foreground font-medium">
            Active
          </span>
        </div>
        <div className="size-8 rounded-full flex items-center justify-center bg-muted/40 group-hover:bg-primary group-hover:text-primary-foreground transition-colors text-muted-foreground shadow-sm">
          <ChevronRight className="size-4" />
        </div>
      </div>
    </Link>
  );
}
