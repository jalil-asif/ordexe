"use client";

import { useState } from "react";
import { format } from "date-fns";
import { useRouter } from "next/navigation";
import { ChevronDown } from "lucide-react";
import type { Customer } from "@/types/customer";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useBulkDeleteCustomers } from "@/hooks/use-customers";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useStore } from "@/hooks/use-stores";
import { getCurrencySymbol } from "@/lib/utils";

interface CustomersTableProps {
  storeId: string;
  customers?: Customer[];
  isLoading: boolean;
}

export function CustomersTable({
  storeId,
  customers = [],
  isLoading,
}: CustomersTableProps) {
  const router = useRouter();
  const { store } = useStore(storeId);
  const currencySymbol = getCurrencySymbol(store?.meta?.currency);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const bulkDelete = useBulkDeleteCustomers(storeId);

  const handleBulkDelete = () => {
    if (confirm("Are you sure you want to delete the selected customers?")) {
      bulkDelete.mutate(selectedIds, {
        onSuccess: () => setSelectedIds([]),
      });
    }
  };

  if (isLoading) {
    return (
      <div className="p-12 text-center text-sm font-medium text-muted-foreground animate-pulse">
        Loading customers...
      </div>
    );
  }

  if (customers.length === 0) {
    return (
      <div className="p-12 text-center text-sm font-medium text-muted-foreground">
        No customers found.
      </div>
    );
  }

  return (
    <div className="w-full">
      {/* Mobile View */}
      <div className="flex flex-col sm:hidden w-full">
        <div className="flex items-center justify-between px-4 py-1 h-12 border-b border-border bg-subtle/50">
          <div className="flex items-center gap-3">
            <Checkbox
              checked={
                selectedIds.length === customers.length && customers.length
                  ? true
                  : selectedIds.length
                    ? "indeterminate"
                    : false
              }
              onCheckedChange={(checked) => {
                if (checked) {
                  setSelectedIds(customers.map((c) => c.id));
                } else {
                  setSelectedIds([]);
                }
              }}
            />
            <span className="text-sm font-medium">
              {selectedIds.length
                ? `${selectedIds.length} selected`
                : "Select all"}
            </span>
          </div>
          {selectedIds.length && (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" size="sm">
                  Actions <ChevronDown className="ml-2 h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem
                  className="text-destructive focus:text-destructive"
                  onClick={handleBulkDelete}
                  disabled={bulkDelete.isPending}
                >
                  Delete
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          )}
        </div>
        {customers.map((customer) => (
          <div
            key={customer.id}
            onClick={() =>
              router.push(`/admin/stores/${storeId}/customers/${customer.id}`)
            }
            className="flex items-start gap-4 p-4 border-b border-border last:border-0 hover:bg-subtle/30 cursor-pointer"
          >
            <div className="pt-1" onClick={(e) => e.stopPropagation()}>
              <Checkbox
                checked={selectedIds.includes(customer.id)}
                onCheckedChange={(checked) => {
                  if (checked) {
                    setSelectedIds((prev) => [...prev, customer.id]);
                  } else {
                    setSelectedIds((prev) =>
                      prev.filter((id) => id !== customer.id),
                    );
                  }
                }}
              />
            </div>
            <div className="flex flex-col gap-1 w-full">
              <div className="flex items-center justify-between gap-2">
                <span className="font-semibold text-sm text-foreground">
                  {customer.name || "Anonymous"}
                </span>
                <Badge
                  variant={customer.isWholesale ? "default" : "secondary"}
                  className="uppercase text-[10px] font-bold"
                >
                  {customer.isWholesale ? "Wholesale" : "Retail"}
                </Badge>
              </div>
              <div className="text-sm text-muted-foreground">
                {customer.phone || customer.email || "-"}
              </div>
              <div className="text-sm text-muted-foreground">
                Orders:{" "}
                <span className="font-medium text-foreground">
                  {customer.totalOrders}
                </span>{" "}
                • Spent:{" "}
                <span className="font-medium text-foreground">
                  {currencySymbol}{Number(customer.totalSpent).toFixed(2)}
                </span>
              </div>
              {customer.referralCode && (
                <div className="mt-1">
                  <span className="text-muted-foreground text-xs mr-2">
                    Code:
                  </span>
                  <code className="text-xs bg-muted px-1.5 py-0.5 rounded border">
                    {customer.referralCode}
                  </code>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Desktop View */}
      <div className="hidden sm:block overflow-x-auto">
        <Table>
          <TableHeader className="bg-subtle/50">
            <TableRow className="border-border">
              <TableHead className="w-12 pl-4">
                <Checkbox
                  checked={
                    selectedIds.length === customers.length && customers.length
                      ? true
                      : selectedIds.length
                        ? "indeterminate"
                        : false
                  }
                  onCheckedChange={(checked) => {
                    if (checked) {
                      setSelectedIds(customers.map((c) => c.id));
                    } else {
                      setSelectedIds([]);
                    }
                  }}
                  aria-label="Select all"
                />
              </TableHead>
              <TableHead>
                {selectedIds.length ? (
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="outline" size="sm" className="-ml-3">
                        {selectedIds.length} selected{" "}
                        <ChevronDown className="ml-2 h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="start">
                      <DropdownMenuItem
                        className="text-destructive focus:text-destructive"
                        onClick={handleBulkDelete}
                        disabled={bulkDelete.isPending}
                      >
                        Delete
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                ) : (
                  "Customer"
                )}
              </TableHead>
              <TableHead>Phone / Email</TableHead>
              <TableHead>Referral Code</TableHead>
              <TableHead>Type</TableHead>
              <TableHead>Orders</TableHead>
              <TableHead>Total Spent</TableHead>
              <TableHead className="text-right pr-4">Last Order</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {customers.map((customer) => (
              <TableRow
                key={customer.id}
                className="cursor-pointer border-border hover:bg-subtle/30 transition-colors group"
                onClick={() =>
                  router.push(
                    `/admin/stores/${storeId}/customers/${customer.id}`,
                  )
                }
              >
                <TableCell
                  className="pl-4"
                  onClick={(e) => e.stopPropagation()}
                >
                  <Checkbox
                    checked={selectedIds.includes(customer.id)}
                    onCheckedChange={(checked) => {
                      if (checked) {
                        setSelectedIds((prev) => [...prev, customer.id]);
                      } else {
                        setSelectedIds((prev) =>
                          prev.filter((id) => id !== customer.id),
                        );
                      }
                    }}
                  />
                </TableCell>
                <TableCell className="font-medium text-foreground">
                  {customer.name || "Anonymous"}
                </TableCell>
                <TableCell className="text-muted-foreground">
                  {customer.phone || customer.email || "-"}
                </TableCell>
                <TableCell>
                  <code className="text-xs bg-muted px-1.5 py-0.5 rounded border border-border">
                    {customer.referralCode}
                  </code>
                </TableCell>
                <TableCell>
                  <Badge
                    variant={customer.isWholesale ? "default" : "secondary"}
                    className="uppercase text-[10px] font-bold"
                  >
                    {customer.isWholesale ? "Wholesale" : "Retail"}
                  </Badge>
                </TableCell>
                <TableCell>{customer.totalOrders}</TableCell>
                <TableCell>{currencySymbol}{Number(customer.totalSpent).toFixed(2)}</TableCell>
                <TableCell className="text-muted-foreground text-sm text-right pr-4">
                  {customer.lastOrderDate
                    ? format(new Date(customer.lastOrderDate), "dd MMM yyyy")
                    : "Never"}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
