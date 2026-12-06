import { useFormContext, Controller } from "react-hook-form";
import { Card, CardContent } from "@ordexe/ui/components/card";
import { Switch } from "@ordexe/ui/components/switch";
import { Label } from "@ordexe/ui/components/label";
import { usePermissions } from "@/hooks/use-permissions";
import type { Store } from "@ordexe/shared/types/store";
import { DeleteStoreSection } from "./DeleteStoreSection";

interface DangerZoneCardProps {
  store: Store;
}

export function DangerZoneCard({ store }: DangerZoneCardProps) {
  const { control } = useFormContext();
  // Admins hold stores.delete, but the API lets only the owner delete the store: ask who made it, not useCan.
  const { isOwner } = usePermissions();

  return (
    <Card>
      <CardContent>
        <div className="border-b border-border pb-4 mb-6">
          <h3 className="text-base font-semibold text-foreground flex items-center gap-2">
            <span>Danger zone</span>
          </h3>
        </div>
        <div className="space-y-6">
          <Controller
            name="meta.disableCheckout"
            control={control}
            render={({ field }) => (
              <div className="flex items-start space-x-4">
                <Switch
                  id="disable-checkout"
                  checked={field.value}
                  onCheckedChange={field.onChange}
                  className="mt-1"
                />
                <div>
                  <Label htmlFor="disable-checkout" className="text-base">
                    Disable checkout
                  </Label>
                  <p className="text-xs text-muted-foreground">
                    Entry points to checkout will be disabled and customers
                    cannot place orders anymore.
                  </p>
                </div>
              </div>
            )}
          />

          <Controller
            name="meta.disableStore"
            control={control}
            render={({ field }) => (
              <div className="flex items-start space-x-4">
                <Switch
                  id="disable-store"
                  checked={field.value}
                  onCheckedChange={field.onChange}
                  className="mt-1"
                />
                <div>
                  <Label htmlFor="disable-store" className="text-base">
                    Disable store
                  </Label>
                  <p className="text-xs text-muted-foreground">
                    Stores will be disabled and all visitors will be redirected
                    to WhatsApp.
                  </p>
                </div>
              </div>
            )}
          />
        </div>

        {/* Delete Store Section (owner only; the API enforces the same) */}
        <div className="mt-6 pt-6 border-t border-border">
          <DeleteStoreSection store={store} isOwner={isOwner} />
        </div>
      </CardContent>
    </Card>
  );
}
