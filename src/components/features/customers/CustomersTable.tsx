"use client";

import { format } from "date-fns";
import { useRouter } from "next/navigation";
import type { Customer } from "@/types/customer";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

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
        {customers.map((customer) => (
          <div
            key={customer.id}
            onClick={() =>
              router.push(`/admin/stores/${storeId}/customers/${customer.id}`)
            }
            className="flex items-start gap-4 p-4 border-b border-border last:border-0 hover:bg-subtle/30 cursor-pointer"
          >
            <div className="pt-1" onClick={(e) => e.stopPropagation()}>
              <Checkbox />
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
                  ৳{Number(customer.totalSpent).toFixed(2)}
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
                <Checkbox />
              </TableHead>
              <TableHead>Customer</TableHead>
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
                  <Checkbox />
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
                <TableCell>৳{Number(customer.totalSpent).toFixed(2)}</TableCell>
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
