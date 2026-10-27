import type { Metadata } from "next";
import { SearchResultsClient } from "@/components/features/storefront/search/SearchResultsClient";

interface PageProps {
  params: Promise<{ storeSlug: string }>;
  searchParams: Promise<{ q?: string | string[] }>;
}

// Result pages are endless variations of the catalog; keep them out of search.
export const metadata: Metadata = {
  title: "Search",
  robots: { index: false, follow: true },
};

export default async function StorefrontSearchPage({
  params,
  searchParams,
}: PageProps) {
  const { storeSlug } = await params;
  const { q } = await searchParams;
  const query = (Array.isArray(q) ? q[0] : q)?.slice(0, 100) ?? "";

  return <SearchResultsClient storeSlug={storeSlug} query={query} />;
}
