"use client";

import type { MouseEvent } from "react";
import Link from "next/link";
import { ChevronRight, ExternalLink } from "lucide-react";
import moment from "moment";
import { Avatar, AvatarFallback, AvatarImage } from "@ordexe/ui/components/avatar";
import { Badge } from "@ordexe/ui/components/badge";
import type { Store } from "@ordexe/shared/types/store";
import { getBrandColor } from "@ordexe/shared/lib/format";
import { getStorefrontDisplayAddress, getStorefrontUrl } from "@ordexe/shared/lib/storefront-url";
import { useAuth } from "@/hooks/use-auth";
import { daysLeft, RENEWAL_DAYS, URGENT_DAYS } from "@/lib/subscription";

interface StoreCardProps {
  store: Store;
}

export function StoreCard({ store }: StoreCardProps) {
  const { user } = useAuth();
  const userStore = user?.stores.find((s) => s.publicId === store.publicId);
  const planEndsAt = userStore?.plan?.endsAt;
  const safeBrandColor = getBrandColor(store.brandColor);
  const brandLogo = store?.storeLogo || store?.logo;

  const handleOpenStorefront = (e: MouseEvent) => {
    e.stopPropagation();
    e.preventDefault();
    window.open(getStorefrontUrl(store), "_blank", "noopener,noreferrer");
  };

  return (
    <Link
      href={`/admin/stores/${store.publicId}`}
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
          <div className="flex items-center gap-2 min-w-0">
            <h3 className="font-heading font-semibold text-base truncate tracking-tight text-foreground transition-colors group-hover:text-primary">
              {store.name}
            </h3>
            {userStore?.pausedAt && <Badge variant="destructive">Paused</Badge>}
            {userStore?.pausesOn && (
              <Badge variant="warning">
                Pauses {moment(userStore.pausesOn).format("D MMM")}
              </Badge>
            )}
            {planEndsAt && daysLeft(planEndsAt) <= RENEWAL_DAYS && (
              <Badge variant={daysLeft(planEndsAt) <= URGENT_DAYS ? "destructive" : "warning"}>
                {userStore?.plan?.name} ends {moment(planEndsAt).format("D MMM")}
              </Badge>
            )}
          </div>
          <div className="flex items-center gap-1.5 mt-0.5">
            <button
              type="button"
              onClick={handleOpenStorefront}
              aria-label="Open storefront in a new tab"
              className="group/link flex items-center gap-1.5 mt-0.5 cursor-pointer text-left min-w-0"
            >
                <span className="text-xs font-mono text-muted-foreground truncate">
                  {getStorefrontDisplayAddress(store)}
                </span>
              <ExternalLink className="size-3.5 shrink-0 text-muted-foreground opacity-0 transition-opacity group-hover/link:opacity-100" />
            </button>
          </div>
        </div>
      </div>
      <div className="flex items-center gap-4 pl-4 shrink-0">
        <div className="size-8 rounded-full flex items-center justify-center bg-muted/40 group-hover:bg-primary group-hover:text-primary-foreground transition-colors text-muted-foreground shadow-sm">
          <ChevronRight className="size-4" />
        </div>
      </div>
    </Link>
  );
}
