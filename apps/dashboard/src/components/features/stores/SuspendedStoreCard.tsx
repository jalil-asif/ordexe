import { Avatar, AvatarFallback, AvatarImage } from "@ordexe/ui/components/avatar";
import { Badge } from "@ordexe/ui/components/badge";
import type { SuspendedStore } from "@/types/user";

/**
 * A store this user is paused in: its plan has fewer seats than its team.
 * It can't be opened, so the card says why and who can change it.
 */
export function SuspendedStoreCard({ store }: { store: SuspendedStore }) {
  return (
    <div className="flex items-center gap-4 p-4 rounded-xl border border-dashed border-border/60 bg-card/50">
      <Avatar className="size-12 rounded-xl shrink-0 opacity-60">
        <AvatarImage src={store.storeLogo ?? undefined} alt={store.name} className="object-cover" />
        <AvatarFallback className="rounded-xl font-heading font-bold text-lg">
          {store.name.substring(0, 2).toUpperCase()}
        </AvatarFallback>
      </Avatar>
      <div className="min-w-0">
        <div className="flex items-center gap-2 min-w-0">
          <h3 className="font-heading font-semibold text-base truncate text-muted-foreground">
            {store.name}
          </h3>
          <Badge variant="secondary">Paused</Badge>
        </div>
        <p className="text-xs text-muted-foreground mt-0.5">
          This store&apos;s plan has fewer team seats than members, so your access is paused.
          Ask the store owner to upgrade or free a seat.
        </p>
      </div>
    </div>
  );
}
