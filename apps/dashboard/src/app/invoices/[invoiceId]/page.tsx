import type { Metadata } from "next";
import { Suspense } from "react";
import { PublicInvoiceView } from "@/components/features/billing/PublicInvoiceView";

export const metadata: Metadata = {
  title: "Invoice | Ordexe",
  // Opened from a private pay link; never index it.
  robots: { index: false, follow: false },
};

export default async function PublicInvoicePage({
  params,
}: {
  params: Promise<{ invoiceId: string }>;
}) {
  const { invoiceId } = await params;
  return (
    <main className="min-h-screen bg-muted/30 px-4 py-10">
      <Suspense>
        <PublicInvoiceView invoicePublicId={invoiceId} />
      </Suspense>
    </main>
  );
}
