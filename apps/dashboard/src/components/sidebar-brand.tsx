"use client";

import {
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@ordexe/ui/components/sidebar";
import {
  ExternalLink,
  ListCheck,
  Plus,
  Lock,
  LogOutIcon,
  BadgeCheckIcon,
  CreditCardIcon,
} from "lucide-react";
import Link from "next/link";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@ordexe/ui/components/dropdown-menu";
import { Avatar, AvatarFallback, AvatarImage } from "@ordexe/ui/components/avatar";
import { ChevronsUpDownIcon } from "lucide-react";
import { useStoreCreation, useStore } from "@/hooks/use-stores";
import { getBrandColor } from "@ordexe/shared/lib/format";
import { useStoreBilling } from "@/hooks/use-billing";
import { useStoreMemberRole } from "@/hooks/use-team";
import { STORE_ROLE } from "@/types/team";
import { getStorefrontUrl } from "@ordexe/shared/lib/storefront-url";

export function SidebarBrand({ storePublicId }: { storePublicId: string }) {
  const { isMobile } = useSidebar();
  const { store } = useStore(storePublicId);
  const storeCreation = useStoreCreation();
  const { data: membership } = useStoreMemberRole(storePublicId);
  // Billing is admin-only; don't request it for staff or viewers.
  const canManageBilling = Boolean(
    membership && (membership.isOwner || membership.role === STORE_ROLE.ADMIN),
  );
  const { data: billing } = useStoreBilling(
    canManageBilling ? storePublicId : undefined,
  );
  const billingHref = `/admin/stores/${storePublicId}/settings/billing`;

  const brandLogo = store?.storeLogo || store?.logo;
  const safeBrandColor = getBrandColor(store?.brandColor);

  return (
    <SidebarMenu>
      <SidebarMenuItem>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <SidebarMenuButton
              size="lg"
              className="data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground"
            >
              <Avatar className="h-8 w-8 rounded-lg shrink-0">
                <AvatarImage src={brandLogo ?? undefined} alt={store?.name} className="object-cover" />
                <AvatarFallback 
                  className="rounded-lg text-white font-heading font-bold"
                  style={{ backgroundColor: safeBrandColor }}
                >
                  {store?.name ? store.name.substring(0, 2).toUpperCase() : "ST"}
                </AvatarFallback>
              </Avatar>
              <div className="grid flex-1 text-left text-sm leading-tight">
                <span className="truncate font-medium">{store?.name}</span>
                <span className="truncate text-xs">{store?.slug}</span>
              </div>
              <ChevronsUpDownIcon className="ml-auto size-4" />
            </SidebarMenuButton>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            className="w-(--radix-dropdown-menu-trigger-width) min-w-56 rounded-lg"
            side={isMobile ? "bottom" : "right"}
            align="end"
            sideOffset={4}
          >
            {canManageBilling && (
              <>
                <DropdownMenuGroup>
                  <DropdownMenuItem asChild>
                    <Link href={billingHref} className="w-full cursor-pointer">
                      <CreditCardIcon />
                      {billing ? `${billing.subscription.planName} plan` : "Plan"}
                    </Link>
                  </DropdownMenuItem>
                </DropdownMenuGroup>
                <DropdownMenuSeparator />
              </>
            )}
            <DropdownMenuGroup>
              <DropdownMenuItem asChild>
                <a
                  href={store ? getStorefrontUrl(store) : "#"}
                  className="w-full cursor-pointer"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <ExternalLink />
                  View Storefront
                </a>
              </DropdownMenuItem>
              <DropdownMenuItem asChild>
                <Link href="/admin/stores" className="w-full cursor-pointer">
                  <ListCheck />
                  All Stores
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem className="cursor-pointer" onSelect={storeCreation.start}>
                {storeCreation.locked ? <Lock /> : <Plus />}
                Create New Store
              </DropdownMenuItem>
            </DropdownMenuGroup>
            <DropdownMenuSeparator />
            <DropdownMenuGroup>
              <DropdownMenuItem asChild>
                <Link href="/admin/account" className="w-full cursor-pointer">
                  <BadgeCheckIcon />
                  Account
                </Link>
              </DropdownMenuItem>
            </DropdownMenuGroup>
            <DropdownMenuSeparator />
            <DropdownMenuItem asChild>
              <Link href="/signout" className="w-full cursor-pointer">
                <LogOutIcon />
                Log out
              </Link>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </SidebarMenuItem>
    </SidebarMenu>
  );
}
