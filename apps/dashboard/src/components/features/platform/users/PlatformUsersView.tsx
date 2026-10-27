"use client";

import { useState } from "react";
import { RefreshCwIcon, Search } from "lucide-react";
import { Button } from "@ordexe/ui/components/button";
import { Input } from "@ordexe/ui/components/input";
import { useAuth } from "@/hooks/use-auth";
import { useDebounce } from "@/hooks/use-debounce";
import { usePlatformUsers } from "@/hooks/use-platform-users";
import { cn } from "@ordexe/ui/lib/utils";
import { USER_STATUS, type PlatformUser, type UserStatus } from "@/types/user";
import { PlatformPaginationFooter } from "../PlatformPaginationFooter";
import { PlatformUsersTable } from "./PlatformUsersTable";
import { UserStatusDialog } from "./UserStatusDialog";

type StatusFilter = UserStatus | "all";

const STATUS_TABS: { label: string; value: StatusFilter }[] = [
  { label: "All", value: "all" },
  { label: "Active", value: USER_STATUS.ACTIVE },
  { label: "Suspended", value: USER_STATUS.SUSPENDED },
  { label: "Banned", value: USER_STATUS.BANNED },
];

export function PlatformUsersView() {
  const { user: currentUser } = useAuth();
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<StatusFilter>("all");
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(25);
  const [selected, setSelected] = useState<{
    user: PlatformUser;
    status: UserStatus;
  } | null>(null);

  const debouncedSearch = useDebounce(search.trim(), 300);
  const { data, isLoading, isError, refetch, isRefetching } = usePlatformUsers({
    search: debouncedSearch || undefined,
    status: status === "all" ? undefined : status,
    page,
    limit,
  });

  return (
    <div className="py-6 space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Users</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Suspending or banning signs the user out on their next request.
            Their stores stay intact.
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
        <div className="flex flex-col gap-4 border-b border-border p-4 bg-background">
          <div className="relative">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              type="search"
              aria-label="Search users"
              placeholder="Search by name or email"
              className="pl-9 w-full"
              value={search}
              onChange={(event) => {
                setSearch(event.target.value);
                setPage(1);
              }}
            />
          </div>
          <div role="tablist" aria-label="Status" className="flex flex-wrap items-center gap-2">
            {STATUS_TABS.map((tab) => {
              const isActive = tab.value === status;
              return (
                <button
                  key={tab.value}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => {
                    setStatus(tab.value);
                    setPage(1);
                  }}
                  className={cn(
                    "px-2 py-0.5 text-sm font-medium rounded-full transition-colors",
                    isActive
                      ? "bg-secondary text-secondary-foreground"
                      : "text-muted-foreground hover:bg-muted hover:text-foreground",
                  )}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {isError ? (
          <div className="p-8 text-center text-sm text-muted-foreground">
            Users could not be loaded.
          </div>
        ) : (
          <PlatformUsersTable
            users={data?.data ?? []}
            isLoading={isLoading}
            currentUserId={currentUser?.id}
            onChangeStatus={(user, nextStatus) => setSelected({ user, status: nextStatus })}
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

      <UserStatusDialog
        user={selected?.user ?? null}
        status={selected?.status ?? null}
        onOpenChange={(open) => !open && setSelected(null)}
      />
    </div>
  );
}
