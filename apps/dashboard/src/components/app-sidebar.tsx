"use client";

import * as React from "react";

import { useParams } from "next/navigation";
import { NavMain } from "@/components/nav-main";
import { SidebarBrand } from "@/components/sidebar-brand";
import { usePermissions } from "@/hooks/use-permissions";
import { Permission } from "@/lib/permissions";
import { WEBSITE_PAGES } from "@/components/features/website/website-pages";
import {
  Sidebar,
  SidebarContent,
  SidebarHeader,
  SidebarRail,
} from "@ordexe/ui/components/sidebar";
import {
  Settings2Icon,
  PieChartIcon,
  ShoppingBagIcon,
  PackageIcon,
  GlobeIcon,
  UsersIcon,
} from "lucide-react";

interface NavItem {
  title: string;
  url: string;
  exactMatch?: boolean;
  /** What opens it: without it the item is not shown. */
  permission?: Permission;
}

interface NavGroup extends Omit<NavItem, "exactMatch"> {
  icon?: React.ReactNode;
  isActive?: boolean;
  directLink?: boolean;
  items?: NavItem[];
}

export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
  const params = useParams();
  const storePublicId = params?.storeId as string | undefined;
  const { can } = usePermissions();
  const base = storePublicId ? `/admin/stores/${storePublicId}` : "/admin/stores";

  /** What this member may open: an item shows when it needs nothing or they have it; a group left empty goes. */
  const visible = (groups: NavGroup[]) =>
    groups
      .filter((group) => !group.permission || can(group.permission))
      .map((group) => ({ ...group, items: group.items?.filter((item) => !item.permission || can(item.permission)) }))
      .filter((group) => !group.items || group.items.length > 0);

  const dynamicNavMain = visible([
    ...(storePublicId
      ? [{ title: "Dashboard", url: base, icon: <PieChartIcon />, directLink: true }]
      : []),
    {
      title: "Orders",
      url: "#",
      icon: <ShoppingBagIcon />,
      isActive: true,
      items: [
        { title: "All", url: `${base}/orders`, exactMatch: true, permission: Permission.ORDERS_READ },
        { title: "Summary", url: `${base}/orders/summary`, permission: Permission.ORDERS_READ },
      ],
    },
    {
      title: "Products",
      url: "#",
      icon: <PackageIcon />,
      isActive: true,
      items: [
        { title: "All", url: `${base}/products`, permission: Permission.PRODUCTS_READ },
        { title: "Category", url: `${base}/categories`, permission: Permission.CATEGORIES_READ },
        { title: "Discount", url: `${base}/discounts`, permission: Permission.DISCOUNTS_READ },
      ],
    },
    {
      title: "Customers",
      url: `${base}/customers`,
      icon: <UsersIcon />,
      directLink: true,
      permission: Permission.CUSTOMERS_READ,
    },
    {
      title: "Settings",
      url: "#",
      icon: <Settings2Icon />,
      items: [
        { title: "General", url: `${base}/settings/general`, permission: Permission.STORES_UPDATE },
        { title: "Domain", url: `${base}/settings/domain`, permission: Permission.STORES_UPDATE },
        { title: "SEO", url: `${base}/settings/seo`, permission: Permission.STORES_UPDATE },
        { title: "Delivery", url: `${base}/delivery-options`, permission: Permission.DELIVERY_OPTIONS_READ },
        { title: "Team", url: `${base}/settings/team`, permission: Permission.MEMBERS_READ },
        { title: "Billing", url: `${base}/settings/billing`, permission: Permission.BILLING_READ },
      ],
    },
  ]);

  const salesChannelsNav = storePublicId
    ? visible([
        {
          title: "Website",
          url: "#",
          icon: <GlobeIcon />,
          isActive: true,
          items: WEBSITE_PAGES.map((page) => ({
            title: page.label,
            url: `${base}/website/${page.segment}`,
            permission: page.read,
          })),
        },
      ])
    : [];

  return (
    <Sidebar collapsible="icon" {...props}>
      <SidebarHeader>
        <SidebarBrand storePublicId={storePublicId ?? ""} />
      </SidebarHeader>
      <SidebarContent>
        <NavMain items={dynamicNavMain} />
        {salesChannelsNav.length > 0 && (
          <NavMain items={salesChannelsNav} label="Sales Channels" />
        )}
      </SidebarContent>
      <SidebarRail />
    </Sidebar>
  );
}
