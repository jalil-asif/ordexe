"use client";

import * as React from "react";

import { useParams } from "next/navigation";
import { NavMain } from "@/components/nav-main";
import { NavProjects } from "@/components/nav-projects";
import { NavUser } from "@/components/nav-user";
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
  FrameIcon,
  PieChartIcon,
  MapIcon,
  HomeIcon,
  ListOrderedIcon,
  Shirt,
} from "lucide-react";

// Base sample data.
const data = {
  navMainRest: [
    {
      title: "Customer",
      url: "/dashboard/customer",
      icon: <HomeIcon />,
      directLink: true,
    },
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
  projects: [
    {
      name: "Design Engineering",
      url: "#",
      icon: <FrameIcon />,
    },
    {
      name: "Sales & Marketing",
      url: "#",
      icon: <PieChartIcon />,
    },
    {
      name: "Travel",
      url: "#",
      icon: <MapIcon />,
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
            ? `/admin/stores/${storeId}/product-categories`
            : "/admin/stores",
        },
        {
          title: "Discount",
          url: storeId
            ? `/admin/stores/${storeId}/product-discounts`
            : "/admin/stores",
        },
      ],
    },
    ...data.navMainRest,
  ];

  return (
    <Sidebar collapsible="icon" {...props}>
      <SidebarHeader>
        <SidebarBrand storeId={storeId ?? ""} />
      </SidebarHeader>
      <SidebarContent>
        <NavMain items={dynamicNavMain} />
        <NavProjects projects={data.projects} />
      </SidebarContent>
      <SidebarFooter>
        <NavUser />
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  );
}
