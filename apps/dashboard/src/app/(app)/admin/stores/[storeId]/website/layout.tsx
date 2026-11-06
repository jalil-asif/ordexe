import React, { PropsWithChildren } from "react";
import { WebsiteDesignLayout } from "@/components/features/website/WebsiteDesignLayout";

interface WebsiteLayoutProps extends PropsWithChildren {
  /** storeId is the store's publicId. */
  params: Promise<{
    storeId: string;
  }>;
}

export default async function StoreWebsiteAdminLayout({
  params,
  children,
}: WebsiteLayoutProps) {
  const { storeId: storePublicId } = await params;
  return <WebsiteDesignLayout storePublicId={storePublicId}>{children}</WebsiteDesignLayout>;
}
