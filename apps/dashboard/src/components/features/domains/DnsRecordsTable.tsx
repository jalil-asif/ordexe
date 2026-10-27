"use client";

import { CopyButton } from "@/components/common/CopyButton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@ordexe/ui/components/table";
import type { DnsRecordInstruction } from "@/types/domain";

/** DNS records the merchant adds at their domain provider. */
export function DnsRecordsTable({ records }: { records: DnsRecordInstruction[] }) {
  return (
    <div className="rounded-xl border border-border overflow-hidden">
      {/* Mobile */}
      <ul className="sm:hidden divide-y divide-border">
        {records.map((record) => (
          <li key={`${record.type}-${record.name}`} className="p-3 space-y-2 text-sm">
            <div className="flex items-center justify-between">
              <span className="font-semibold">{record.type}</span>
              <span className="text-xs text-muted-foreground">
                {record.purpose === "ownership" ? "Proves ownership" : "Points to your store"}
              </span>
            </div>
            <RecordValue label="Name" value={record.name} />
            <RecordValue label="Value" value={record.value} />
          </li>
        ))}
      </ul>

      {/* Desktop */}
      <div className="hidden sm:block">
        <Table>
          <TableHeader className="bg-subtle/50">
            <TableRow className="border-border">
              <TableHead className="pl-4 w-20">Type</TableHead>
              <TableHead>Name</TableHead>
              <TableHead>Value</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {records.map((record) => (
              <TableRow key={`${record.type}-${record.name}`} className="border-border">
                <TableCell className="pl-4 font-semibold">{record.type}</TableCell>
                <TableCell>
                  <RecordValue value={record.name} />
                </TableCell>
                <TableCell>
                  <RecordValue value={record.value} />
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}

function RecordValue({ label, value }: { label?: string; value: string }) {
  return (
    <div className="flex items-center gap-1 min-w-0">
      {label && <span className="text-xs text-muted-foreground w-12 shrink-0">{label}</span>}
      <code className="font-mono text-xs break-all">{value}</code>
      <CopyButton value={value} label={`Copy ${value}`} />
    </div>
  );
}
