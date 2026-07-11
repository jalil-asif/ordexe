import { redirect } from "next/navigation";

interface PageProps {
  params: Promise<{
    storeSlug: string;
  }>;
}

export default async function LegacyCheckoutRedirectPage({ params }: PageProps) {
  const { storeSlug } = await params;
  redirect(`/${storeSlug}/checkout`);
}
