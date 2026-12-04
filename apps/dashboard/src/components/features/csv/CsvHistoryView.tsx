"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import moment from "moment";
import { ArrowLeft, Download } from "lucide-react";
import { Badge } from "@ordexe/ui/components/badge";
import { Button } from "@ordexe/ui/components/button";
import { Skeleton } from "@ordexe/ui/components/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@ordexe/ui/components/table";
import { RoleGuard } from "@/components/guards/RoleGuard";
import {
  useCsvExports,
  useCsvImports,
  useDownloadCsvExport,
  useDownloadCsvImport,
} from "@/hooks/use-csv";
import { useFeatureEnabled } from "@/hooks/use-billing";
import { useStoreAccess } from "@/hooks/use-store-access";
import type { CsvExport, CsvImportStatus, CsvImportSummary } from "@/services/csv.service";
import { STORE_ROLE } from "@/types/team";

/** Export statuses are a subset of these. */
const STATUS_BADGES: Record<
  CsvImportStatus,
  { label: string; variant: "outline" | "secondary" | "warning" | "success" | "destructive" }
> = {
  draft: { label: "Not started", variant: "outline" },
  waiting: { label: "Waiting", variant: "secondary" },
  processing: { label: "Running", variant: "warning" },
  completed: { label: "Completed", variant: "success" },
  failed: { label: "Failed", variant: "destructive" },
};

const dateTime = (value: string) => moment(value).format("D MMM YYYY, h:mm A");

/** The store's imports and exports; their files are kept 7 days. */
export function CsvHistoryView({ storePublicId }: { storePublicId: string }) {
  return (
    <RoleGuard storePublicId={storePublicId} requiredRoles={[STORE_ROLE.ADMIN, STORE_ROLE.STAFF]}>
      <HistoryContent storePublicId={storePublicId} />
    </RoleGuard>
  );
}

function HistoryContent({ storePublicId }: { storePublicId: string }) {
  const router = useRouter();
  // Exports are admin-only, like the API.
  const { isAdmin } = useStoreAccess(storePublicId);
  // And only on plans with CSV export.
  const exportEnabled = useFeatureEnabled(storePublicId, "csv-export");
  const imports = useCsvImports(storePublicId);
  const exports = useCsvExports(storePublicId, isAdmin && Boolean(exportEnabled));
  const download = useDownloadCsvExport(storePublicId);
  const downloadImport = useDownloadCsvImport(storePublicId);

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <Button onClick={() => router.back()} variant="ghost" size="icon" aria-label="Back">
          <ArrowLeft />
        </Button>
        <div className="min-w-0">
          <h1 className="text-xl font-semibold">Imports & exports</h1>
          <p className="text-sm text-muted-foreground">
            Every import and export stays listed here. Their files can be downloaded
            for 7 days, then they are deleted.
          </p>
        </div>
      </div>

      <HistorySection
        title="Imports"
        isLoading={imports.isLoading}
        isError={imports.isError && !imports.data}
        empty={imports.data?.data.length === 0 ? "No imports yet." : null}
      >
        {imports.data && imports.data.data.length > 0 && (
          <Table className="text-nowrap">
            <TableHeader>
              <TableRow>
                <TableHead>File</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Rows</TableHead>
                <TableHead>By</TableHead>
                <TableHead>Started</TableHead>
                <TableHead>Finished</TableHead>
                {isAdmin && <TableHead>Download</TableHead>}
              </TableRow>
            </TableHeader>
            <TableBody>
              {imports.data.data.map((row) => (
                <TableRow key={row.publicId}>
                  <TableCell className="max-w-56 truncate">
                    <Link
                      href={`/admin/stores/${storePublicId}/imports/${row.publicId}`}
                      className="font-medium hover:underline"
                      title={row.fileName}
                    >
                      {row.fileName}
                    </Link>
                  </TableCell>
                  <TableCell className="capitalize">{row.type}</TableCell>
                  <TableCell>
                    <StatusBadge status={row.status} />
                  </TableCell>
                  <TableCell
                    className="max-w-56 truncate text-muted-foreground"
                    title={row.error ?? undefined}
                  >
                    {importRows(row)}
                  </TableCell>
                  <TableCell>{row.createdBy?.name ?? "—"}</TableCell>
                  <TableCell title={dateTime(row.createdAt)}>
                    {moment(row.createdAt).fromNow()}
                  </TableCell>
                  <TableCell className="text-muted-foreground">
                    {row.finishedAt ? dateTime(row.finishedAt) : "—"}
                  </TableCell>
                  {isAdmin && (
                    <TableCell>
                      {row.fileAvailable ? (
                        <Button
                          variant="outline"
                          size="sm"
                          className="gap-1.5"
                          onClick={() => downloadImport.mutate(row.publicId)}
                          disabled={downloadImport.isPending && downloadImport.variables === row.publicId}
                        >
                          <Download className="size-3.5" />
                          Download
                        </Button>
                      ) : (
                        <span className="text-muted-foreground">File deleted</span>
                      )}
                    </TableCell>
                  )}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </HistorySection>

      {isAdmin && exportEnabled && (
        <HistorySection
          title="Exports"
          isLoading={exports.isLoading}
          isError={exports.isError && !exports.data}
          empty={exports.data?.data.length === 0 ? "No exports yet." : null}
        >
          {exports.data && exports.data.data.length > 0 && (
            <Table className="text-nowrap">
              <TableHeader>
                <TableRow>
                  <TableHead>Type</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Rows</TableHead>
                  <TableHead>By</TableHead>
                  <TableHead>Created</TableHead>
                  <TableHead>File</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {exports.data.data.map((row) => (
                  <TableRow key={row.publicId}>
                    <TableCell className="capitalize">{row.type}</TableCell>
                    <TableCell>
                      <StatusBadge status={row.status} />
                    </TableCell>
                    <TableCell className="text-muted-foreground">{row.rowCount ?? "—"}</TableCell>
                    <TableCell>{row.requestedBy?.name ?? "—"}</TableCell>
                    <TableCell title={dateTime(row.createdAt)}>
                      {moment(row.createdAt).fromNow()}
                    </TableCell>
                    <TableCell>
                      <ExportFile
                        row={row}
                        downloading={download.isPending && download.variables === row.publicId}
                        onDownload={() => download.mutate(row.publicId)}
                      />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </HistorySection>
      )}
    </div>
  );
}

function HistorySection({
  title,
  isLoading,
  isError,
  empty,
  children,
}: {
  title: string;
  isLoading: boolean;
  isError: boolean;
  empty: string | null;
  children: React.ReactNode;
}) {
  return (
    <section className="overflow-hidden rounded-xl border border-border bg-card">
      <h2 className="border-b border-border px-4 py-3 text-base font-medium">{title}</h2>
      {isLoading && <Skeleton className="m-4 h-24 rounded-lg" />}
      {isError && (
        <p className="p-4 text-sm text-destructive">{title} could not be loaded.</p>
      )}
      {empty && <p className="p-4 text-sm text-muted-foreground">{empty}</p>}
      {children}
    </section>
  );
}

function StatusBadge({ status }: { status: CsvImportStatus }) {
  const { label, variant } = STATUS_BADGES[status];
  return <Badge variant={variant}>{label}</Badge>;
}

function importRows(row: CsvImportSummary): string {
  if (row.status === "completed") {
    return row.skippedCount > 0
      ? `${row.importedCount} imported, ${row.skippedCount} skipped`
      : `${row.importedCount} imported`;
  }
  if (row.status === "failed") {
    return row.errorCount ? `${row.errorCount} errors` : (row.error ?? "—");
  }
  return `${row.lineCount} lines`;
}

/** Download while the link works; otherwise why there is no file. */
function ExportFile({
  row,
  downloading,
  onDownload,
}: {
  row: CsvExport;
  downloading: boolean;
  onDownload: () => void;
}) {
  if (row.status === "failed") {
    return (
      <span className="block max-w-56 truncate text-sm text-destructive" title={row.error ?? undefined}>
        {row.error ?? "Failed"}
      </span>
    );
  }
  if (row.status !== "completed") return <span className="text-muted-foreground">—</span>;
  if (!row.fileAvailable) {
    return <span className="text-muted-foreground">File deleted</span>;
  }
  return (
    <Button variant="outline" size="sm" className="gap-1.5" onClick={onDownload} disabled={downloading}>
      <Download className="size-3.5" />
      Download
    </Button>
  );
}
