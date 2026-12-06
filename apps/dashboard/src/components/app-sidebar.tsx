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
  const storePublicId = params?.storeId as string | undefined;
  // Hide sections the API would refuse for this role (display only).
  const { canViewCustomers, canViewTeam, canEditWebsite, isAdmin } = useStoreAccess(storePublicId);

  const dynamicNavMain = [
    ...(storePublicId
      ? [
          {
            title: "Dashboard",
            url: `/admin/stores/${storePublicId}`,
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
          url: storePublicId ? `/admin/stores/${storePublicId}/orders` : "/admin/stores",
          exactMatch: true,
        },
        {
          title: "Summary",
          url: storePublicId
            ? `/admin/stores/${storePublicId}/orders/summary`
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
          url: storePublicId ? `/admin/stores/${storePublicId}/products` : "/admin/stores",
        },
        {
          title: "Category",
          url: storePublicId
            ? `/admin/stores/${storePublicId}/categories`
            : "/admin/stores",
        },
        {
          title: "Discount",
          url: storePublicId ? `/admin/stores/${storePublicId}/discounts` : "/admin/stores",
        },
      ],
    },
    ...(canViewCustomers
      ? [
          {
            title: "Customers",
            url: storePublicId ? `/admin/stores/${storePublicId}/customers` : "/admin/stores",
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
        // The store's details and address are for the owner and admins.
        ...(isAdmin
          ? [
              {
                title: "General",
                url: storePublicId
                  ? `/admin/stores/${storePublicId}/settings/general`
                  : "/admin/stores",
              },
              {
                title: "Domain",
                url: storePublicId
                  ? `/admin/stores/${storePublicId}/settings/domain`
                  : "/admin/stores",
              },
            ]
          : []),
        {
          title: "Delivery",
          url: storePublicId
            ? `/admin/stores/${storePublicId}/delivery-options`
            : "/admin/stores",
        },
        ...(canViewTeam
          ? [
              {
                title: "Team",
                url: storePublicId
                  ? `/admin/stores/${storePublicId}/settings/team`
                  : "/admin/stores",
              },
            ]
          : []),
        ...(isAdmin
          ? [
              {
                title: "Billing",
                url: storePublicId
                  ? `/admin/stores/${storePublicId}/settings/billing`
                  : "/admin/stores",
              },
            ]
          : []),
      ],
    },
  ];

  const salesChannelsNav = storePublicId
    ? [
        {
          title: "Website",
          url: "#",
          icon: <GlobeIcon />,
          isActive: true,
          items: [
            {
              title: "Storefront",
              url: `/admin/stores/${storePublicId}/website/storefront`,
            },
            {
              title: "Checkout",
              url: `/admin/stores/${storePublicId}/website/checkout`,
            },
            // Only the owner and admins may open the appearance.
            ...(canEditWebsite
              ? [
                  {
                    title: "Appearance",
                    url: `/admin/stores/${storePublicId}/website/appearance`,
                  },
                ]
              : []),
            {
              title: "Menu",
              url: `/admin/stores/${storePublicId}/website/menu`,
            },
          ],
        },
      ]
    : [];

  return (
    <Sidebar collapsible="icon" {...props}>
      <SidebarHeader>
        <SidebarBrand storePublicId={storePublicId ?? ""} />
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
