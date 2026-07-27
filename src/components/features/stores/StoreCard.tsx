"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Phone,
  Tag,
  MoreVertical,
  Trash2,
  ExternalLink,
  Copy,
  Check,
} from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { toast } from "sonner";
import { StoreDeleteSheet } from "./StoreDeleteSheet";
import type { Store } from "@/types/store";
import { getBrandColor } from "@/lib/utils";

interface StoreCardProps {
  store: Store;
}

export function StoreCard({ store }: StoreCardProps) {
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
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
    <>
      <Card className="group relative overflow-hidden transition-all duration-200 flex flex-col justify-between bg-card p-6 space-y-5">
        {/* Top Header: Brand Avatar, Title, and Actions Menu */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3.5 min-w-0">
            <Avatar className="size-12 rounded-2xl shrink-0 shadow-sm transition-transform duration-200 group-hover:scale-105">
              <AvatarImage src={brandLogo ?? undefined} alt={store.name} className="object-cover" />
              <AvatarFallback
                className="rounded-2xl font-heading font-bold text-lg text-white"
                style={{ backgroundColor: safeBrandColor }}
              >
                {store.name ? store.name.substring(0, 2).toUpperCase() : "ST"}
              </AvatarFallback>
            </Avatar>
            <div className="min-w-0 flex-1">
              <h3 className="font-heading font-semibold text-base truncate tracking-tight text-foreground group-hover:text-primary transition-colors">
                {store.name}
              </h3>
              <div className="flex items-center gap-1 mt-0.5">
                <span className="text-xs font-mono text-muted-foreground truncate">
                  ordexe.app/{store.slug}
                </span>
                <button
                  type="button"
                  onClick={handleCopyLink}
                  aria-label="Copy store link"
                  className="p-1 rounded-md text-muted-foreground hover:text-foreground hover:bg-muted transition-colors cursor-pointer shrink-0"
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

          {/* Action Dropdown Menu */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                size="icon-sm"
                variant="ghost"
                className="size-8 shrink-0 text-muted-foreground hover:text-foreground hover:bg-muted/80 cursor-pointer -mr-1 -mt-1"
                aria-label="Store actions"
              >
                <MoreVertical className="size-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-48">
              <DropdownMenuItem
                asChild
                className="cursor-pointer gap-2.5 font-medium"
              >
                <Link href={`/admin/stores/${store.id}`}>
                  <ExternalLink className="size-4 text-muted-foreground" />
                  <span>Open Portal</span>
                </Link>
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                variant="destructive"
                onSelect={() => setIsDeleteOpen(true)}
                className="cursor-pointer gap-2.5 font-medium"
              >
                <Trash2 className="size-4" />
                <span>Delete Storefront</span>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        {/* Middle Section: Metadata Badges & Contact */}
        <div className="flex items-center justify-between gap-2 pt-1 flex-wrap">
          <Badge
            variant="outline"
            className="shrink-0 font-normal text-xs bg-muted/40 text-muted-foreground capitalize border-border/80"
          >
            <Tag className="size-3 mr-1.5 opacity-70" />
            {store.category || "Retail"}
          </Badge>

          {store.phone && (
            <div className="flex items-center gap-1.5 text-xs font-mono text-muted-foreground">
              <Phone className="size-3 opacity-70 shrink-0" />
              <span>{store.phone}</span>
            </div>
          )}
        </div>

        {/* Bottom Section: Clean Footer with Active Status & Manage CTA */}
        <div className="pt-4 border-t border-border/60 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="size-2 rounded-full bg-emerald-500 animate-pulse shrink-0" />
            <span className="text-xs text-muted-foreground font-medium">
              Active
            </span>
          </div>
          <Link href={`/admin/stores/${store.id}`}>
            <Button
              size="sm"
              variant="secondary"
              className="gap-1.5 h-8 px-3.5 text-xs font-semibold hover:bg-primary hover:text-primary-foreground cursor-pointer group-hover:translate-x-0.5 transition-all shadow-2xs"
            >
              <span>Manage</span>
              <ArrowRight className="size-3.5" />
            </Button>
          </Link>
        </div>
      </Card>

      {/* Slide-over Sheet for Delete */}
      <StoreDeleteSheet
        key={`delete-${store.id}-${isDeleteOpen}`}
        store={store}
        open={isDeleteOpen}
        onOpenChange={setIsDeleteOpen}
      />
    </>
  );
}
