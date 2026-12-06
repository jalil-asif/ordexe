import { AppSidebar } from "@/components/app-sidebar";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@ordexe/ui/components/breadcrumb";
import { Separator } from "@ordexe/ui/components/separator";
import {
  SidebarInset,
  SidebarProvider,
  SidebarTrigger,
} from "@ordexe/ui/components/sidebar";
import { PropsWithChildren } from "react";
import { StoreBanners } from "@/components/features/billing/StoreBanners";
import { StoreGuard } from "@/components/guards/StoreGuard";
import { StorePermissions } from "@/components/guards/StorePermissions";

export default function StoreDashboardLayout({ children }: PropsWithChildren) {
  return (
    <StoreGuard>
      <StorePermissions>
        <SidebarProvider>
          <AppSidebar />
          <SidebarInset>
            <header className="flex h-16 shrink-0 items-center gap-2 print:hidden transition-[width,height] ease-linear group-has-data-[collapsible=icon]/sidebar-wrapper:h-12">
              <div className="flex items-center gap-2 px-5">
                <SidebarTrigger className="-ml-1" />
                <Separator
                  orientation="vertical"
                  className="mr-2 data-vertical:h-4 data-vertical:self-auto"
                />
                <Breadcrumb>
                  <BreadcrumbList>
                    <BreadcrumbItem className="hidden md:block">
                      <BreadcrumbLink href="/admin/stores">Stores</BreadcrumbLink>
                    </BreadcrumbItem>
                    <BreadcrumbSeparator className="hidden md:block" />
                    <BreadcrumbItem>
                      <BreadcrumbPage>Store management</BreadcrumbPage>
                    </BreadcrumbItem>
                  </BreadcrumbList>
                </Breadcrumb>
              </div>
            </header>
            <div className="px-6 pb-12 max-w-6xl w-full mx-auto">
              <StoreBanners />
              {children}
            </div>
          </SidebarInset>
        </SidebarProvider>
      </StorePermissions>
    </StoreGuard>
  );
}
