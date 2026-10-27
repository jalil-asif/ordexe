"use client";

import { Card, CardContent } from "@ordexe/ui/components/card";
import { CopyButton } from "@/components/common/CopyButton";
import { RoleGuard } from "@/components/guards/RoleGuard";
import { useStore } from "@/hooks/use-stores";
import { formatStoreAddress } from "@ordexe/shared/lib/storefront-host";
import { STORE_ROLE } from "@/types/team";
import { CustomDomainCard } from "./CustomDomainCard";

interface DomainSettingsViewProps {
  storeId: string;
}

export function DomainSettingsView({ storeId }: DomainSettingsViewProps) {
  return (
    <RoleGuard storeId={storeId} requiredRoles={[STORE_ROLE.ADMIN]}>
      <div className="max-w-2xl mx-auto space-y-6 pb-20">
        <div>
          <h2 className="text-2xl font-semibold tracking-tight">Domain</h2>
          <p className="text-sm text-muted-foreground mt-1">
            Where customers find your store.
          </p>
        </div>
        <DefaultAddressCard storeId={storeId} />
        <CustomDomainCard storeId={storeId} />
      </div>
    </RoleGuard>
  );
}

function DefaultAddressCard({ storeId }: { storeId: string }) {
  const { store } = useStore(storeId);
  const address = store ? formatStoreAddress(store.slug) : "";

  return (
    <Card>
      <CardContent className="space-y-3">
        <div>
          <h3 className="text-base font-semibold">Ordexe address</h3>
          <p className="text-xs text-muted-foreground mt-0.5">
            Always works, even after you connect your own domain. Change it in
            Settings → General.
          </p>
        </div>
        {address && (
          <div className="flex items-center gap-2 rounded-xl border border-border bg-muted/30 px-3 py-2">
            <code className="font-mono text-sm truncate">{address}</code>
            <CopyButton value={`https://${address}`} label="Copy store address" />
          </div>
        )}
      </CardContent>
    </Card>
  );
}
