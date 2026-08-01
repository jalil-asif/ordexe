import { useFormContext, Controller } from "react-hook-form";
import { Card, CardContent } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";

export function DangerZoneCard() {
  const { control } = useFormContext();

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
            name="settings.disableCheckout"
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
            name="settings.disableStore"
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
      </CardContent>
    </Card>
  );
}
