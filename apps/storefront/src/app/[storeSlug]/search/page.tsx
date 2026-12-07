import type { Metadata } from "next";
import { SearchResultsClient } from "@/components/features/storefront/search/SearchResultsClient";
import { storePageMetadata } from "@/lib/page-metadata.server";

interface PageProps {
  params: Promise<{ storeSlug: string }>;
  searchParams: Promise<{ q?: string | string[] }>;
}

// Result pages are endless variations of the catalog; keep them out of search.
export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { storeSlug } = await params;
  return storePageMetadata(storeSlug, "Search", { index: false, follow: true });
}

export default async function StorefrontSearchPage({
  params,
  searchParams,
}: PageProps) {
  const { storeSlug } = await params;
  const { q } = await searchParams;
  const query = (Array.isArray(q) ? q[0] : q)?.slice(0, 100) ?? "";

  return <SearchResultsClient storeSlug={storeSlug} query={query} />;
}
