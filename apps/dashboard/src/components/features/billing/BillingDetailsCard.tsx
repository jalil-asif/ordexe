import { Card, CardContent } from "@ordexe/ui/components/card";
import { BillingDetailsForm } from "./BillingDetailsForm";

export function BillingDetailsCard({ storePublicId }: { storePublicId: string }) {
  return (
    <Card>
      <CardContent>
        <div className="border-b border-border pb-4 mb-5">
          <h3 className="text-base font-semibold text-foreground">Billing details</h3>
          <p className="text-xs text-muted-foreground mt-0.5">
            Shown on your invoices. Invoices and payment emails go to the billing email.
          </p>
        </div>
        <BillingDetailsForm storePublicId={storePublicId} />
      </CardContent>
    </Card>
  );
}
