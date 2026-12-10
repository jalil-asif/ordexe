import type { Metadata } from "next";
import { NOINDEX, storePageMetadata } from "@/lib/page-metadata.server";

// The order pages are reachable only by their link; keep them out of search.
export async function generateMetadata({
  params,
}: {
  params: Promise<{ storeSlug: string }>;
}): Promise<Metadata> {
  const { storeSlug } = await params;
  return storePageMetadata(storeSlug, "Your order", NOINDEX);
}

export default function OrderLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
