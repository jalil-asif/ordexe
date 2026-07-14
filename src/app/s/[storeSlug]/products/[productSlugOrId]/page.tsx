import { redirect } from "next/navigation";

export default async function LegacyProductsRedirectPage({
  params,
}: {
  params: Promise<{ storeSlug: string; productSlugOrId: string }>;
}) {
  const { storeSlug, productSlugOrId } = await params;
  redirect(`/${storeSlug}/products/${productSlugOrId}`);
}
