"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, Printer } from "lucide-react";
import { Alert, AlertDescription } from "@ordexe/ui/components/alert";
import { Button } from "@ordexe/ui/components/button";
import { Skeleton } from "@ordexe/ui/components/skeleton";
import { RoleGuard } from "@/components/guards/RoleGuard";
import { useInvoice } from "@/hooks/use-billing";
import { useRedirectWhenMissing } from "@/hooks/use-redirect-when-missing";
import { useStoreAccess } from "@/hooks/use-store-access";
import { STORE_ROLE } from "@/types/team";
import type { Invoice } from "@/types/billing";
import { InvoiceDocument } from "./InvoiceDocument";
import { PayInvoiceDialog } from "./PayInvoiceDialog";

interface StoreInvoiceViewProps {
  storePublicId: string;
  invoicePublicId: string;
}

export function StoreInvoiceView(props: StoreInvoiceViewProps) {
  return (
    <RoleGuard storePublicId={props.storePublicId} requiredRoles={[STORE_ROLE.ADMIN]}>
      <InvoiceContent {...props} />
    </RoleGuard>
  );
}

function InvoiceContent({ storePublicId, invoicePublicId }: StoreInvoiceViewProps) {
  const { data: invoice, isLoading, isError, error } = useInvoice(storePublicId, invoicePublicId);
  const [paying, setPaying] = useState<Invoice | null>(null);
  const { isOwner } = useStoreAccess(storePublicId);
  const notFound = useRedirectWhenMissing(
    error,
    `/admin/stores/${storePublicId}/settings/billing`,
    "Invoice",
  );

  if (notFound) return null;

  return (
    <div className="max-w-3xl mx-auto space-y-4 pb-20">
      <div className="flex items-center justify-between gap-4 print:hidden">
        <Button variant="ghost" size="sm" className="gap-2" asChild>
          <Link href={`/admin/stores/${storePublicId}/settings/billing`}>
            <ArrowLeft className="size-4" />
            Billing
          </Link>
        </Button>
        <Button variant="outline" size="sm" className="gap-2" onClick={() => window.print()}>
          <Printer className="size-4" />
          Print
        </Button>
      </div>

      {isLoading && <Skeleton className="h-150 rounded-2xl" />}
      {isError && !invoice && (
        <Alert variant="destructive">
          <AlertDescription>This invoice could not be loaded.</AlertDescription>
        </Alert>
      )}
      {invoice && (
        <InvoiceDocument
          invoice={invoice}
          actions={
            invoice.status === "open" &&
            isOwner && (
              <Button onClick={() => setPaying(invoice)}>Pay this invoice</Button>
            )
          }
        />
      )}
      <PayInvoiceDialog
        storePublicId={storePublicId}
        invoice={paying}
        onClose={() => setPaying(null)}
      />
    </div>
  );
}
