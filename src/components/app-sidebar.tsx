"use client";

import * as React from "react";

import { useParams } from "next/navigation";
import { NavMain } from "@/components/nav-main";
import { NavLanguage } from "@/components/nav-language";
import { SidebarBrand } from "@/components/sidebar-brand";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarRail,
} from "@/components/ui/sidebar";
import {
  BookOpenIcon,
  Settings2Icon,
  PieChartIcon,
  ListOrderedIcon,
  Shirt,
  GlobeIcon,
  UsersIcon,
} from "lucide-react";

// Base sample data.
const data = {
  navMainRest: [
    {
      title: "Settings",
      url: "#",
      icon: <Settings2Icon />,
      items: [
        {
          title: "General",
          url: "#",
        },
        {
          title: "Team",
          url: "#",
        },
        {
          title: "Billing",
          url: "#",
        },
        {
          title: "Limits",
          url: "#",
        },
      ],
    },
    {
      title: "Documentation",
      url: "#",
      icon: <BookOpenIcon />,
      items: [
        {
          title: "Introduction",
          url: "#",
        },
        {
          title: "Get Started",
          url: "#",
        },
        {
          title: "Tutorials",
          url: "#",
        },
        {
          title: "Changelog",
          url: "#",
        },
      ],
    },
  ],
};

export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
  const params = useParams();
  const storeId = params?.storeId as string | undefined;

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
      icon: <ListOrderedIcon />,
      isActive: true,
      items: [
        {
          title: "All",
          url: storeId ? `/admin/stores/${storeId}/orders` : "/admin/stores",
        },
        {
          title: "Payments",
          url: storeId ? `/admin/stores/${storeId}/payments` : "/admin/stores",
        },
        {
          title: "Summary",
          url: "#",
        },
      ],
    },
    {
      title: "Products",
      url: "#",
      icon: <Shirt />,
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
    {
      title: "Customer",
      url: storeId ? `/admin/stores/${storeId}/customers` : "/admin/stores",
      icon: <UsersIcon />,
      directLink: true,
    },
    {
      title: "Settings",
      url: "#",
      icon: <Settings2Icon />,
      items: [
        {
          title: "General",
          url: storeId ? `/admin/stores/${storeId}/settings/general` : "/admin/stores",
        },
        {
          title: "Delivery",
          url: storeId
            ? `/admin/stores/${storeId}/delivery-options`
            : "/admin/stores",
        },
        {
          title: "Team",
          url: "#",
        },
        {
          title: "Billing",
          url: "#",
        },
      ],
    },
    ...data.navMainRest.filter((item) => item.title !== "Settings"),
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
        <NavMain items={dynamicNavMain} label="Platform" />
        {salesChannelsNav.length > 0 && (
          <NavMain items={salesChannelsNav} label="Sales Channels" />
        )}
      </SidebarContent>
      <SidebarFooter>
        <NavLanguage />
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  );
}
