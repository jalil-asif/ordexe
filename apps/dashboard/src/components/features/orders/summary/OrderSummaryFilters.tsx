"use client";

import { Button } from "@ordexe/ui/components/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@ordexe/ui/components/popover";
import { Calendar } from "@ordexe/ui/components/calendar";
import { Checkbox } from "@ordexe/ui/components/checkbox";
import { ORDER_STATUS, PAYMENT_STATUS, OrderStatus, PaymentStatus } from "@ordexe/shared/types/order";
import { format } from "date-fns";
import { CalendarIcon, ChevronDownIcon, ListFilterIcon } from "lucide-react";
import { DateRange } from "react-day-picker";
import { useState } from "react";

interface OrderSummaryFiltersProps {
  dateRange: DateRange | undefined;
  setDateRange: (range: DateRange | undefined) => void;
  selectedStatuses: OrderStatus[];
  setSelectedStatuses: (statuses: OrderStatus[]) => void;
  selectedPaymentStatuses: PaymentStatus[];
  setSelectedPaymentStatuses: (statuses: PaymentStatus[]) => void;
}

const ALL_STATUSES = Object.values(ORDER_STATUS);
const ALL_PAYMENT_STATUSES = Object.values(PAYMENT_STATUS);

export function OrderSummaryFilters({
  dateRange,
  setDateRange,
  selectedStatuses,
  setSelectedStatuses,
  selectedPaymentStatuses,
  setSelectedPaymentStatuses,
}: OrderSummaryFiltersProps) {
  const [dateOpen, setDateOpen] = useState(false);

  const toggleStatus = (status: OrderStatus) => {
    if (selectedStatuses.includes(status)) {
      setSelectedStatuses(selectedStatuses.filter((s) => s !== status));
    } else {
      setSelectedStatuses([...selectedStatuses, status]);
    }
  };

  const togglePaymentStatus = (status: PaymentStatus) => {
    if (selectedPaymentStatuses.includes(status)) {
      setSelectedPaymentStatuses(selectedPaymentStatuses.filter((s) => s !== status));
    } else {
      setSelectedPaymentStatuses([...selectedPaymentStatuses, status]);
    }
  };

  return (
    <div className="flex flex-wrap items-center gap-2">
      {/* Date Filter */}
      <Popover open={dateOpen} onOpenChange={setDateOpen}>
        <PopoverTrigger asChild>
          <Button
            variant="outline"
            size="sm"
            className="w-auto h-9 justify-start text-left font-normal text-xs"
          >
            <CalendarIcon className="mr-2 h-3.5 w-3.5" />
            {dateRange?.from ? (
              dateRange.to ? (
                <>
                  {format(dateRange.from, "MMM d, yyyy")} -{" "}
                  {format(dateRange.to, "MMM d, yyyy")}
                </>
              ) : (
                format(dateRange.from, "MMM d, yyyy")
              )
            ) : (
              <span>Pick a date range</span>
            )}
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-auto p-0" align="start">
          <Calendar
            mode="range"
            defaultMonth={dateRange?.from}
            selected={dateRange}
            onSelect={setDateRange}
            numberOfMonths={2}
          />
        </PopoverContent>
      </Popover>

      {/* Combined Status Filter */}
      <Popover>
        <PopoverTrigger asChild>
          <Button variant="outline" size="sm" className="h-9 min-w-[100px] justify-between text-xs">
            <span className="flex items-center gap-2">
              <ListFilterIcon className="h-3.5 w-3.5" />
              Status
            </span>
            <ChevronDownIcon className="ml-2 h-3.5 w-3.5 opacity-50" />
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-[240px] p-4" align="start">
          <div className="space-y-6">
            <div className="space-y-3">
              <h4 className="font-medium text-xs text-muted-foreground uppercase tracking-wider">Order status</h4>
              <div className="space-y-2">
                {ALL_STATUSES.map((status) => (
                  <div key={status} className="flex items-center space-x-2">
                    <Checkbox
                      id={`status-${status}`}
                      checked={selectedStatuses.includes(status)}
                      onCheckedChange={() => toggleStatus(status)}
                      className="h-4 w-4"
                    />
                    <label
                      htmlFor={`status-${status}`}
                      className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 capitalize"
                    >
                      {status}
                    </label>
                  </div>
                ))}
              </div>
            </div>
            <div className="space-y-3">
              <h4 className="font-medium text-xs text-muted-foreground uppercase tracking-wider">Payment status</h4>
              <div className="space-y-2">
                {ALL_PAYMENT_STATUSES.map((status) => (
                  <div key={status} className="flex items-center space-x-2">
                    <Checkbox
                      id={`payment-${status}`}
                      checked={selectedPaymentStatuses.includes(status)}
                      onCheckedChange={() => togglePaymentStatus(status)}
                      className="h-4 w-4"
                    />
                    <label
                      htmlFor={`payment-${status}`}
                      className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 capitalize"
                    >
                      {status.replace('-', ' ')}
                    </label>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </PopoverContent>
      </Popover>
    </div>
  );
}
