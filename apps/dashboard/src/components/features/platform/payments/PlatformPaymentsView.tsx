"use client";

import { useState } from "react";
import { RefreshCwIcon } from "lucide-react";
import { Badge } from "@ordexe/ui/components/badge";
import { Button } from "@ordexe/ui/components/button";
import { useDebounce } from "@/hooks/use-debounce";
import {
  usePendingPaymentRequestsCount,
  usePlatformPaymentRequests,
} from "@/hooks/use-platform-payments";
import {
  PAYMENT_REQUEST_STATUS,
  type PaymentRequestStatus,
  type PlatformPaymentRequest,
} from "@/types/billing";
import { PlatformPaymentsToolbar, type StatusFilter } from "./PlatformPaymentsToolbar";
import { PlatformPaymentsTable } from "./PlatformPaymentsTable";
import { PlatformPaginationFooter } from "../PlatformPaginationFooter";
import {
  ReviewPaymentRequestDialog,
  type ReviewAction,
} from "./ReviewPaymentRequestDialog";

export function PlatformPaymentsView() {
  const [status, setStatus] = useState<StatusFilter>(PAYMENT_REQUEST_STATUS.PENDING);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(25);
  const [review, setReview] = useState<{
    request: PlatformPaymentRequest;
    action: ReviewAction;
  } | null>(null);

  const debouncedSearch = useDebounce(search.trim(), 300);
  const { data, isLoading, isError, refetch, isRefetching } =
    usePlatformPaymentRequests({
      status: status === "all" ? undefined : (status as PaymentRequestStatus),
      search: debouncedSearch || undefined,
      page,
      limit,
    });
  const { data: pendingCount } = usePendingPaymentRequestsCount();

  const resetPage = <T,>(setter: (value: T) => void) => (value: T) => {
    setter(value);
    setPage(1);
  };

  return (
    <div className="py-6 space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-semibold tracking-tight">Payment reviews</h1>
            {Boolean(pendingCount) && (
              <Badge variant="warning">{pendingCount} pending</Badge>
            )}
          </div>
          <p className="text-sm text-muted-foreground mt-1">
            Verify each transaction in the bKash or Nagad merchant app before
            approving. Approval activates the plan immediately.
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
        <PlatformPaymentsToolbar
          search={search}
          onSearchChange={resetPage(setSearch)}
          status={status}
          onStatusChange={resetPage(setStatus)}
        />

        {isError ? (
          <div className="p-8 text-center text-sm text-muted-foreground">
            Payment requests could not be loaded.
          </div>
        ) : (
          <PlatformPaymentsTable
            requests={data?.data ?? []}
            isLoading={isLoading}
            onReview={(request, action) => setReview({ request, action })}
          />
        )}

        <PlatformPaginationFooter
          total={data?.total ?? 0}
          page={page}
          limit={limit}
          onPageChange={setPage}
          onLimitChange={resetPage(setLimit)}
        />
      </div>

      <ReviewPaymentRequestDialog
        request={review?.request ?? null}
        action={review?.action ?? null}
        onOpenChange={(open) => !open && setReview(null)}
      />
    </div>
  );
}
