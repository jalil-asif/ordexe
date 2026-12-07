import type { Metadata } from "next";
import { Access } from "@/components/guards/Access";
import { SeoSettingsView } from "@/components/features/seo/SeoSettingsView";
import { Permission } from "@/lib/permissions";

export const metadata: Metadata = {
  title: "SEO",
  description: "How your store looks in search results and shared links",
};

export default async function SeoSettingsPage({
  params,
}: {
  params: Promise<{ storeId: string }>;
}) {
  const { storeId: storePublicId } = await params;

  return (
    <div className="flex-1 space-y-4 mt-6">
      <Access read={Permission.STORES_UPDATE}>
        <SeoSettingsView storePublicId={storePublicId} />
      </Access>
    </div>
  );
}
