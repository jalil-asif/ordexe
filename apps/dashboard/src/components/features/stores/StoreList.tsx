"use client";

import Link from "next/link";
import { Store as StoreIcon, Plus } from "lucide-react";
import { useStores } from "@/hooks/use-stores";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@ordexe/ui/components/button";
import { Card } from "@ordexe/ui/components/card";
import { Skeleton } from "@ordexe/ui/components/skeleton";
import { StoreListHeader } from "./StoreListHeader";
import { StoreCard } from "./StoreCard";
import { SuspendedStoreCard } from "./SuspendedStoreCard";
import { ReceivedInvitationsList } from "@/components/features/invitations/ReceivedInvitationsList";

export function StoreList() {
  const { stores, isLoading, isError } = useStores();
  const suspended = useAuth().user?.suspendedStores ?? [];

  return (
    <div className="flex flex-col font-sans">
      {/* Main Workspace Container */}
      <main className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-4xl flex-1 py-8 space-y-8">
        <ReceivedInvitationsList className="max-w-2xl mx-auto w-full" />
        {isLoading ? (
          <div className="space-y-6">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="space-y-1">
                <Skeleton className="h-8 w-48" />
                <Skeleton className="h-4 w-64" />
              </div>
              <Skeleton className="h-10 w-36" />
            </div>
            <div className="flex flex-col gap-4 max-w-2xl mx-auto w-full mt-4">
              {[1, 2, 3].map((i) => (
                <Card
                  key={i}
                  className="p-4 flex items-center justify-between border-border/60"
                >
                  <div className="flex items-center gap-4">
                    <Skeleton className="size-12 rounded-xl" />
                    <div className="space-y-2">
                      <Skeleton className="h-5 w-32" />
                      <Skeleton className="h-4 w-48" />
                    </div>
                  </div>
                  <Skeleton className="size-8 rounded-full" />
                </Card>
              ))}
            </div>
          </div>
        ) : (
          <>
            {/* Header section */}
            <StoreListHeader />

            {/* Error state */}
            {isError && (
              <Card className="p-8 text-center border-destructive/20 bg-destructive/5">
                <p className="text-sm font-medium text-destructive">
                  Failed to load stores. Please check your connection and try
                  again.
                </p>
              </Card>
            )}

            {/* Empty state */}
            {!isError && stores.length === 0 && (
              <Card className="flex flex-col items-center justify-center p-12 text-center border-dashed bg-card/50">
                <div className="flex size-14 items-center justify-center rounded-2xl bg-primary/10 text-primary mb-4">
                  <StoreIcon className="size-7" />
                </div>
                <h3 className="text-lg font-semibold tracking-tight text-foreground">
                  No storefronts found
                </h3>
                <p className="text-sm text-muted-foreground max-w-sm mt-1 mb-6">
                  You haven&apos;t created any storefronts yet. Launch your
                  first meta storefront in just a few clicks.
                </p>
                <Link href="/onboarding/store">
                  <Button size="lg" className="gap-2 cursor-pointer shadow-sm">
                    <Plus className="size-4" />
                    <span>Launch Your First Store</span>
                  </Button>
                </Link>
              </Card>
            )}

            {/* Store cards list */}
            {!isError && stores.length > 0 && (
              <div className="flex flex-col gap-4 max-w-2xl mx-auto w-full mt-12">
                {stores.map((store) => (
                  <StoreCard key={store.id} store={store} />
                ))}
              </div>
            )}

            {/* Stores the user is paused in by their plan's seats */}
            {suspended.length > 0 && (
              <div className="flex flex-col gap-4 max-w-2xl mx-auto w-full">
                {suspended.map((store) => (
                  <SuspendedStoreCard key={store.publicId} store={store} />
                ))}
              </div>
            )}
          </>
        )}
      </main>
    </div>
  );
}
