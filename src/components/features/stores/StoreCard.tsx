"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Phone,
  Tag,
  MoreVertical,
  Edit3,
  Trash2,
  ExternalLink,
  Copy,
  Check,
} from "lucide-react";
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
import { BRAND_THEMES } from "@/data/brand-themes";
import { StoreEditSheet } from "./StoreEditSheet";
import { StoreDeleteSheet } from "./StoreDeleteSheet";
import type { Store } from "@/types/store";

interface StoreCardProps {
  store: Store;
}

export function StoreCard({ store }: StoreCardProps) {
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  const selectedTheme =
    BRAND_THEMES.find((t) => t.id === store.brandColor) || BRAND_THEMES[0];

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
      <Card className="group relative overflow-hidden transition-all duration-200 hover:border-foreground/20 hover:shadow-lg flex flex-col justify-between bg-card p-6 space-y-5">
        {/* Top Header: Brand Avatar, Title, and Actions Menu */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3.5 min-w-0">
            <div
              className={`flex size-12 shrink-0 items-center justify-center rounded-2xl font-heading font-bold text-lg text-white shadow-sm transition-transform duration-200 group-hover:scale-105 ${selectedTheme.bg}`}
            >
              {store.name.charAt(0).toUpperCase()}
            </div>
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
                onSelect={() => setIsEditOpen(true)}
                className="cursor-pointer gap-2.5 font-medium"
              >
                <Edit3 className="size-4 text-muted-foreground" />
                <span>Edit Storefront</span>
              </DropdownMenuItem>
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

      {/* Slide-over Sheets for Edit and Delete */}
      <StoreEditSheet
        key={`edit-${store.id}-${isEditOpen}`}
        store={store}
        open={isEditOpen}
        onOpenChange={setIsEditOpen}
      />
      <StoreDeleteSheet
        key={`delete-${store.id}-${isDeleteOpen}`}
        store={store}
        open={isDeleteOpen}
        onOpenChange={setIsDeleteOpen}
      />
    </>
  );
}
