import { useState } from "react";
import { useFormContext, Controller } from "react-hook-form";
import { Card, CardContent } from "@ordexe/ui/components/card";
import { Switch } from "@ordexe/ui/components/switch";
import { Label } from "@ordexe/ui/components/label";
import { Input } from "@ordexe/ui/components/input";
import { Button } from "@ordexe/ui/components/button";
import { AlertTriangle, Loader2 } from "lucide-react";
import { useDeleteStore } from "@/hooks/use-stores";
import { useStoreMemberRole } from "@/hooks/use-team";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import type { Store } from "@ordexe/shared/types/store";

interface DangerZoneCardProps {
  store: Store;
}

export function DangerZoneCard({ store }: DangerZoneCardProps) {
  const { control } = useFormContext();
  const [confirmText, setConfirmText] = useState("");
  const router = useRouter();
  const { data: membership } = useStoreMemberRole(store.publicId);
  const isOwner = membership?.isOwner ?? false;

  const { mutate: deleteStore, isPending } = useDeleteStore({
    onSuccess: () => {
      toast.success("Storefront Deleted", {
        description: `"${store.name}" and all associated assets have been permanently removed.`,
      });
      router.push("/admin/stores");
    },
    onError: (error) => {
      toast.error("Deletion Failed", {
        description: error.message || "Could not delete storefront.",
      });
    },
  });

  const handleDelete = () => {
    if (confirmText !== store.slug) return;
    deleteStore(store.publicId);
  };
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
        {!isOwner ? (
          <p className="mt-6 pt-6 border-t border-border text-sm text-muted-foreground">
            Only the store owner can delete this store.
          </p>
        ) : (
          <div className="mt-6 pt-6 border-t border-border">
            <div className="mb-4">
              <h4 className="text-base font-medium text-foreground">
                Delete store
              </h4>
              <Label
                htmlFor="confirm-delete"
                className="text-xs text-muted-foreground font-normal"
              >
                Enter{" "}
                <span className="font-mono text-foreground font-semibold">
                  {store.slug}
                </span>{" "}
                to confirm deletion
              </Label>
            </div>
            <div className="space-y-4">
              <Input
                id="confirm-delete"
                value={confirmText}
                onChange={(e) => setConfirmText(e.target.value)}
                disabled={isPending}
              />
              <Button
                type="button"
                variant="destructive"
                onClick={handleDelete}
                disabled={isPending || confirmText !== store.slug}
                className="w-full"
              >
                {isPending ? (
                  <Loader2 className="animate-spin" />
                ) : (
                  "Delete store"
                )}
              </Button>

              <div className="rounded-xl border border-destructive/20 bg-destructive/5 p-4 flex items-start gap-3">
                <AlertTriangle className="size-5 shrink-0 text-destructive mt-0.5" />
                <div className="space-y-1">
                  <h4 className="text-sm font-semibold text-destructive">
                    Danger
                  </h4>
                  <p className="text-sm text-foreground">
                    Orders, products, customers, and all other store-related
                    settings will be permanently deleted.
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
