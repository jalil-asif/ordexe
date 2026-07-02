"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight, Phone, Tag } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import type { Store } from "@/types/store";

interface StoreCardProps {
  store: Store;
}

export function StoreCard({ store }: StoreCardProps) {
  return (
    <Card className="group relative overflow-hidden transition-all duration-200 hover:border-primary/50 hover:shadow-md flex flex-col justify-between">
      {/* Brand accent stripe */}
      <div
        className="absolute top-0 left-0 right-0 h-1 transition-opacity duration-200"
        style={{ backgroundColor: store.brandColor || "var(--primary)" }}
      />

      <div className="p-6 space-y-4">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div
              className="flex size-11 shrink-0 items-center justify-center rounded-xl font-bold text-white shadow-sm transition-transform duration-200 group-hover:scale-105"
              style={{ backgroundColor: store.brandColor || "var(--primary)" }}
            >
              {store.name.charAt(0).toUpperCase()}
            </div>
            <div className="min-w-0 flex-1">
              <h3 className="font-semibold text-base truncate tracking-tight group-hover:text-primary transition-colors text-foreground">
                {store.name}
              </h3>
              <div className="flex items-center gap-1.5 text-xs text-muted-foreground mt-0.5">
                <span>/{store.slug}</span>
              </div>
            </div>
          </div>
          <Badge
            variant="outline"
            className="shrink-0 font-normal text-xs bg-muted/40 capitalize"
          >
            <Tag className="size-3 mr-1 opacity-70" />
            {store.category || "Retail"}
          </Badge>
        </div>

        {store.phone && (
          <div className="flex items-center gap-2 text-xs text-muted-foreground pt-1">
            <Phone className="size-3.5 opacity-70 shrink-0" />
            <span>{store.phone}</span>
          </div>
        )}
      </div>

      <div className="px-6 py-4 bg-muted/30 border-t border-border flex items-center justify-between">
        <span className="text-xs text-muted-foreground font-medium">
          Active Storefront
        </span>
        <Link href={`/admin/stores/${store.id}`}>
          <Button
            size="sm"
            variant="ghost"
            className="gap-1.5 h-8 px-3 text-xs font-semibold hover:bg-primary/10 hover:text-primary cursor-pointer group-hover:translate-x-0.5 transition-all"
          >
            <span>Manage</span>
            <ArrowRight className="size-3.5" />
          </Button>
        </Link>
      </div>
    </Card>
  );
}
