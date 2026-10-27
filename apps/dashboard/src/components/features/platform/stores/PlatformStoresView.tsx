"use client";

import { useState } from "react";
import { RefreshCwIcon, Search } from "lucide-react";
import { Button } from "@ordexe/ui/components/button";
import { Input } from "@ordexe/ui/components/input";
import { useDebounce } from "@/hooks/use-debounce";
import { usePlatformStores } from "@/hooks/use-platform-stores";
import type { PlatformStore } from "@/types/billing";
import { PlatformPaginationFooter } from "../PlatformPaginationFooter";
import { PlatformStoresTable } from "./PlatformStoresTable";
import { GrantPlanDialog } from "./GrantPlanDialog";

export function PlatformStoresView() {
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(25);
  const [selectedStore, setSelectedStore] = useState<PlatformStore | null>(null);

  const debouncedSearch = useDebounce(search.trim(), 300);
  const { data, isLoading, isError, refetch, isRefetching } = usePlatformStores({
    search: debouncedSearch || undefined,
    page,
    limit,
  });

  return (
    <div className="py-6 space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Stores</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Every store on Ordexe with its current plan. Grant a plan for
            Enterprise contracts, offline payments or extensions.
          </p>
        </div>
        <Button
          variant="outline"
          size="sm"
          className="gap-2 self-start sm:self-auto"
          onClick={() => refetch()}
          disabled={isRefetching}
        >
          <RefreshCwIcon className={`size-4 ${isRefetching ? "animate-spin" : ""}`} />
          Refresh
        </Button>
      </div>

      <div className="rounded-xl border border-border bg-card overflow-hidden">
        <div className="border-b border-border p-4 bg-background">
          <div className="relative">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              type="search"
              aria-label="Search stores"
              placeholder="Search by store name, slug or owner email"
              className="pl-9 w-full"
              value={search}
              onChange={(event) => {
                setSearch(event.target.value);
                setPage(1);
              }}
            />
          </div>
        </div>

        {isError ? (
          <div className="p-8 text-center text-sm text-muted-foreground">
            Stores could not be loaded.
          </div>
        ) : (
          <PlatformStoresTable
            stores={data?.data ?? []}
            isLoading={isLoading}
            onChangePlan={setSelectedStore}
          />
        )}

        <PlatformPaginationFooter
          total={data?.total ?? 0}
          page={page}
          limit={limit}
          onPageChange={setPage}
          onLimitChange={(value) => {
            setLimit(value);
            setPage(1);
          }}
        />
      </div>

      <GrantPlanDialog
        store={selectedStore}
        onOpenChange={(open) => !open && setSelectedStore(null)}
      />
    </div>
  );
}
