import React, { PropsWithChildren } from "react";
import { WebsiteDesignLayout } from "@/components/features/website/WebsiteDesignLayout";

interface WebsiteLayoutProps extends PropsWithChildren {
  params: Promise<{
    storeId: string;
  }>;
}

export default async function StoreWebsiteAdminLayout({
  params,
  children,
}: WebsiteLayoutProps) {
  const { storeId } = await params;
  return <WebsiteDesignLayout storeId={storeId}>{children}</WebsiteDesignLayout>;
}
