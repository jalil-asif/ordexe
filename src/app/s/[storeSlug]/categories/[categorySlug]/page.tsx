import { redirect } from "next/navigation";

export default async function LegacyCategoriesRedirectPage({
  params,
}: {
  params: Promise<{ storeSlug: string; categorySlug: string }>;
}) {
  const { storeSlug, categorySlug } = await params;
  redirect(`/${storeSlug}/categories/${categorySlug}`);
}
