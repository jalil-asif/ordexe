"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Store as StoreIcon, Plus } from "lucide-react";
import { useRouter } from "next/navigation";
import { useStores } from "@/hooks/use-stores";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { StoreListHeader } from "./StoreListHeader";
import { StoreListFilter } from "./StoreListFilter";
import { StoreCard } from "./StoreCard";

export function StoreList() {
  const { stores, isLoading, isError } = useStores();
  const [searchQuery, setSearchQuery] = useState("");
  const router = useRouter();

  // Smart redirect: if there's exactly 1 store, go directly to it
  React.useEffect(() => {
    if (!isLoading && !isError && stores.length === 1) {
      router.replace(`/admin/stores/${stores[0].id}`);
    }
  }, [stores, isLoading, isError, router]);

  const filteredStores = stores.filter(
    (store) =>
      store.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      store.slug.toLowerCase().includes(searchQuery.toLowerCase()) ||
      store.category.toLowerCase().includes(searchQuery.toLowerCase()),
  );

  return (
    <div className="min-h-screen bg-subtle dark:bg-background flex flex-col font-sans">
      {/* Main Workspace Container */}
      <main className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-7xl flex-1 py-8 space-y-8">
        {isLoading ? (
          <div className="space-y-6">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="space-y-1">
                <Skeleton className="h-8 w-48" />
                <Skeleton className="h-4 w-64" />
              </div>
              <Skeleton className="h-10 w-36" />
            </div>
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {[1, 2, 3].map((i) => (
                <Card key={i} className="p-6 space-y-4">
                  <div className="flex items-center justify-between">
                    <Skeleton className="size-10 rounded-lg" />
                    <Skeleton className="h-6 w-20 rounded-full" />
                  </div>
                  <Skeleton className="h-6 w-3/4" />
                  <Skeleton className="h-4 w-1/2" />
                  <div className="pt-4 flex justify-between items-center border-t border-border">
                    <Skeleton className="h-4 w-24" />
                    <Skeleton className="h-8 w-24" />
                  </div>
                </Card>
              ))}
            </div>
          </div>
        ) : (
          <>
            {/* Header section */}
            <StoreListHeader totalCount={stores.length} />

            {/* Search and filters */}
            {stores.length > 0 && (
              <StoreListFilter
                searchQuery={searchQuery}
                onSearchChange={setSearchQuery}
              />
            )}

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

            {/* Store cards grid */}
            {!isError && filteredStores.length > 0 && (
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {filteredStores.map((store) => (
                  <StoreCard key={store.id} store={store} />
                ))}
              </div>
            )}

            {/* No search results */}
            {!isError && stores.length > 0 && filteredStores.length === 0 && (
              <Card className="p-8 text-center border-dashed bg-card/50">
                <p className="text-sm text-muted-foreground">
                  No stores match your search query &ldquo;{searchQuery}&rdquo;.
                </p>
              </Card>
            )}
          </>
        )}
      </main>
    </div>
  );
}
