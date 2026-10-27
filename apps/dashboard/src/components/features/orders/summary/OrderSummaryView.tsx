"use client";

import { useState } from "react";
import { format } from "date-fns";
import { DateRange } from "react-day-picker";
import { OrderSummaryFilters } from "./OrderSummaryFilters";
import { OrderSummaryItemsTable } from "./OrderSummaryItemsTable";
import { OrderSummaryOrdersTable } from "./OrderSummaryOrdersTable";
import { useOrderSummary } from "@/hooks/use-order-summary";
import {
  ORDER_STATUS,
  PAYMENT_STATUS,
  OrderStatus,
  PaymentStatus,
} from "@ordexe/shared/types/order";
import { Tabs, TabsList, TabsTrigger } from "@ordexe/ui/components/tabs";

interface OrderSummaryViewProps {
  storeId: string;
}

export function OrderSummaryView({ storeId }: OrderSummaryViewProps) {
  // Filters state
  const [dateRange, setDateRange] = useState<DateRange | undefined>({
    from: new Date(),
    to: new Date(),
  });

  // Default to all checked
  const [selectedStatuses, setSelectedStatuses] = useState<OrderStatus[]>(
    Object.values(ORDER_STATUS),
  );
  const [selectedPaymentStatuses, setSelectedPaymentStatuses] = useState<
    PaymentStatus[]
  >(Object.values(PAYMENT_STATUS));

  // Query preparation
  const queryOptions = {
    dateFrom: dateRange?.from
      ? format(dateRange.from, "yyyy-MM-dd")
      : undefined,
    dateTo: dateRange?.to ? format(dateRange.to, "yyyy-MM-dd") : undefined,
    // If all are selected, we don't strictly need to send them, but sending them is fine
    statuses: selectedStatuses,
    paymentStatuses: selectedPaymentStatuses,
  };

  const { data, isLoading, isError } = useOrderSummary(storeId, queryOptions);

  return (
    <div>
      <div className="flex flex-col gap-2 md:flex-row md:items-end md:justify-between mb-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Order summary</h2>
          <p className="text-sm text-muted-foreground mt-1">
            Overview of items and orders for the selected period
          </p>
        </div>
      </div>

      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center gap-3">
          <Tabs defaultValue="order-date" className="w-full sm:w-auto">
            <TabsList className="h-9">
              <TabsTrigger value="order-date" className="text-xs px-3 py-1">
                Order date
              </TabsTrigger>
              {/* <TabsTrigger
                value="delivery-date"
                disabled
                className="text-xs px-3 py-1"
              >
                Delivery date
              </TabsTrigger>
              <TabsTrigger
                value="payment-date"
                disabled
                className="text-xs px-3 py-1"
              >
                Payment date
              </TabsTrigger> */}
            </TabsList>
          </Tabs>

          <OrderSummaryFilters
            dateRange={dateRange}
            setDateRange={setDateRange}
            selectedStatuses={selectedStatuses}
            setSelectedStatuses={setSelectedStatuses}
            selectedPaymentStatuses={selectedPaymentStatuses}
            setSelectedPaymentStatuses={setSelectedPaymentStatuses}
          />
        </div>

        {isError ? (
          <div className="p-8 text-center text-destructive border rounded-xl bg-destructive/10">
            Failed to load order summary. Please try again later.
          </div>
        ) : (
          <>
            <OrderSummaryItemsTable
              items={data?.itemQuantities || []}
              isLoading={isLoading}
            />

            <OrderSummaryOrdersTable
              storeId={storeId}
              orders={data?.orders || []}
              totals={data?.totals}
              isLoading={isLoading}
            />
          </>
        )}
      </div>
    </div>
  );
}
