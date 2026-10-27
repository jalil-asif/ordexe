"use client";

import * as React from "react";

import { useParams } from "next/navigation";
import { NavMain } from "@/components/nav-main";
import { SidebarBrand } from "@/components/sidebar-brand";
import { useStoreAccess } from "@/hooks/use-store-access";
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

export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
  const params = useParams();
  const storeId = params?.storeId as string | undefined;
  // Hide sections the API would refuse for this role (display only).
  const { canViewCustomers, canViewTeam, isAdmin } = useStoreAccess(storeId);

  const dynamicNavMain = [
    ...(storeId
      ? [
          {
            title: "Dashboard",
            url: `/admin/stores/${storeId}`,
            icon: <PieChartIcon />,
            directLink: true,
          },
        ]
      : []),
    {
      title: "Orders",
      url: "#",
      icon: <ShoppingBagIcon />,
      isActive: true,
      items: [
        {
          title: "All",
          url: storeId ? `/admin/stores/${storeId}/orders` : "/admin/stores",
          exactMatch: true,
        },
        {
          title: "Summary",
          url: storeId
            ? `/admin/stores/${storeId}/orders/summary`
            : "/admin/stores",
        },
      ],
    },
    {
      title: "Products",
      url: "#",
      icon: <PackageIcon />,
      isActive: true,
      items: [
        {
          title: "All",
          url: storeId ? `/admin/stores/${storeId}/products` : "/admin/stores",
        },
        {
          title: "Category",
          url: storeId
            ? `/admin/stores/${storeId}/categories`
            : "/admin/stores",
        },
        {
          title: "Discount",
          url: storeId ? `/admin/stores/${storeId}/discounts` : "/admin/stores",
        },
      ],
    },
    ...(canViewCustomers
      ? [
          {
            title: "Customers",
            url: storeId ? `/admin/stores/${storeId}/customers` : "/admin/stores",
            icon: <UsersIcon />,
            directLink: true,
          },
        ]
      : []),
    {
      title: "Settings",
      url: "#",
      icon: <Settings2Icon />,
      items: [
        {
          title: "General",
          url: storeId
            ? `/admin/stores/${storeId}/settings/general`
            : "/admin/stores",
        },
        ...(isAdmin
          ? [
              {
                title: "Domain",
                url: storeId
                  ? `/admin/stores/${storeId}/settings/domain`
                  : "/admin/stores",
              },
            ]
          : []),
        {
          title: "Delivery",
          url: storeId
            ? `/admin/stores/${storeId}/delivery-options`
            : "/admin/stores",
        },
        ...(canViewTeam
          ? [
              {
                title: "Team",
                url: storeId
                  ? `/admin/stores/${storeId}/settings/team`
                  : "/admin/stores",
              },
            ]
          : []),
        ...(isAdmin
          ? [
              {
                title: "Billing",
                url: storeId
                  ? `/admin/stores/${storeId}/settings/billing`
                  : "/admin/stores",
              },
            ]
          : []),
      ],
    },
  ];

  const salesChannelsNav = storeId
    ? [
        {
          title: "Website",
          url: "#",
          icon: <GlobeIcon />,
          isActive: true,
          items: [
            {
              title: "Storefront",
              url: `/admin/stores/${storeId}/website/storefront`,
            },
            {
              title: "Checkout",
              url: `/admin/stores/${storeId}/website/checkout`,
            },
            {
              title: "Appearance",
              url: `/admin/stores/${storeId}/website/appearance`,
            },
            {
              title: "Menu",
              url: `/admin/stores/${storeId}/website/menu`,
            },
          ],
        },
      ]
    : [];

  return (
    <Sidebar collapsible="icon" {...props}>
      <SidebarHeader>
        <SidebarBrand storeId={storeId ?? ""} />
      </SidebarHeader>
      <SidebarContent>
        <NavMain items={dynamicNavMain} />
        {salesChannelsNav.length && (
          <NavMain items={salesChannelsNav} label="Sales Channels" />
        )}
      </SidebarContent>
      <SidebarRail />
    </Sidebar>
  );
}
