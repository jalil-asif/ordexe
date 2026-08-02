"use client";

import {
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar";
import { ExternalLink, ListCheck, Plus, SparklesIcon, LogOutIcon, BadgeCheckIcon } from "lucide-react";
import Link from "next/link";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { ChevronsUpDownIcon } from "lucide-react";
import { useStore } from "@/hooks/use-stores";
import { getBrandColor } from "@/lib/utils";

export function SidebarBrand({ storeId }: { storeId: string }) {
  const { isMobile } = useSidebar();
  const { store } = useStore(storeId);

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
            <DropdownMenuGroup>
              <DropdownMenuItem>
                <SparklesIcon />
                Upgrade to Pro
              </DropdownMenuItem>
            </DropdownMenuGroup>
            <DropdownMenuSeparator />
            <DropdownMenuGroup>
              <DropdownMenuItem asChild>
                <Link
                  href={`/${store?.slug}`}
                  className="w-full cursor-pointer"
                  target="_blank"
                >
                  <ExternalLink />
                  View Storefront
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem asChild>
                <Link href="/admin/stores" className="w-full cursor-pointer">
                  <ListCheck />
                  All Stores
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem asChild>
                <Link href="/onboarding" className="w-full cursor-pointer">
                  <Plus />
                  Create New Store
                </Link>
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
