"use client";

import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@ordexe/ui/components/collapsible";
import {
  SidebarGroup,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
} from "@ordexe/ui/components/sidebar";
import { ChevronRightIcon } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

export function NavMain({
  items,
  label,
}: {
  items: {
    title: string;
    url: string;
    icon?: React.ReactNode;
    isActive?: boolean;
    directLink?: boolean;
    items?: {
      title: string;
      url: string;
      exactMatch?: boolean;
    }[];
  }[];
  label?: string;
}) {
  const pathname = usePathname();

  const isLinkActive = (url: string, allowPrefix = false) => {
    if (url === "#") return false;
    return pathname === url || (allowPrefix && pathname.startsWith(`${url}/`));
  };

  return (
    <SidebarGroup>
      {label ? <SidebarGroupLabel>{label}</SidebarGroupLabel> : null}
      <SidebarMenu>
        {items.map((item) => {
          const hasActiveSubItem = item.items?.some((subItem) =>
            isLinkActive(subItem.url, true),
          );

          return (
            <Collapsible
              key={item.title}
              asChild
              defaultOpen={Boolean(item.isActive) || hasActiveSubItem}
              className="group/collapsible"
            >
              <SidebarMenuItem>
                {item.directLink ? (
                  <Link href={item.url}>
                    <SidebarMenuButton
                      tooltip={item.title}
                      asChild
                      isActive={isLinkActive(item.url)}
                    >
                      <span className="flex items-center w-full">
                        {item.icon}
                        <span>{item.title}</span>
                      </span>
                    </SidebarMenuButton>
                  </Link>
                ) : (
                  <CollapsibleTrigger asChild>
                    <SidebarMenuButton tooltip={item.title}>
                      {item.icon}
                      <span>{item.title}</span>
                      <ChevronRightIcon className="ml-auto transition-transform duration-200 group-data-[state=open]/collapsible:rotate-90" />
                    </SidebarMenuButton>
                  </CollapsibleTrigger>
                )}
                <CollapsibleContent>
                  <SidebarMenuSub>
                    {item.items?.map((subItem) => (
                      <SidebarMenuSubItem key={subItem.title}>
                        <SidebarMenuSubButton
                          asChild
                          isActive={isLinkActive(
                            subItem.url,
                            !subItem.exactMatch,
                          )}
                        >
                          <Link href={subItem.url}>
                            <span>{subItem.title}</span>
                          </Link>
                        </SidebarMenuSubButton>
                      </SidebarMenuSubItem>
                    ))}
                  </SidebarMenuSub>
                </CollapsibleContent>
              </SidebarMenuItem>
            </Collapsible>
          );
        })}
      </SidebarMenu>
    </SidebarGroup>
  );
}
