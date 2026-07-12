import React from "react";
import { StorefrontHeader } from "@/components/features/storefront/StorefrontHeader";
import { StorefrontFooter } from "@/components/features/storefront/StorefrontFooter";

interface LayoutProps {
  children: React.ReactNode;
  params: Promise<{ storeSlug: string }>;
}

export default async function StorefrontLayout({ children, params }: LayoutProps) {
  const { storeSlug } = await params;

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col selection:bg-primary/20">
      <StorefrontHeader storeSlug={storeSlug} />
      <div className="flex-1 flex flex-col">{children}</div>
      <StorefrontFooter storeSlug={storeSlug} />
    </div>
  );
}
