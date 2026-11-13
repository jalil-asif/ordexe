"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import moment from "moment";
import { AlertCircle, ArrowLeft, CheckCircle2, Download, Loader2 } from "lucide-react";
import { Button } from "@ordexe/ui/components/button";
import { Label } from "@ordexe/ui/components/label";
import { NativeSelect, NativeSelectOption } from "@ordexe/ui/components/native-select";
import { RadioGroup, RadioGroupItem } from "@ordexe/ui/components/radio-group";
import { Skeleton } from "@ordexe/ui/components/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@ordexe/ui/components/table";
import { cn } from "@ordexe/ui/lib/utils";
import { RoleGuard } from "@/components/guards/RoleGuard";
import {
  useCsvImport,
  useDownloadCsvImport,
  useDownloadCustomerTemplate,
  useDownloadProductTemplate,
  useStartCsvImport,
} from "@/hooks/use-csv";
import { useStoreAccess } from "@/hooks/use-store-access";
import { useRedirectWhenMissing } from "@/hooks/use-redirect-when-missing";
import type { CsvImport } from "@/services/csv.service";
import { STORE_ROLE } from "@/types/team";

interface CsvImportViewProps {
  storePublicId: string;
  importId: string;
}

/** An uploaded CSV: map its columns, then follow the import to its result. */
export function CsvImportView(props: CsvImportViewProps) {
  return (
    <RoleGuard
      storePublicId={props.storePublicId}
      requiredRoles={[STORE_ROLE.ADMIN, STORE_ROLE.STAFF]}
    >
      <ImportContent {...props} />
    </RoleGuard>
  );
}

function ImportContent({ storePublicId, importId }: CsvImportViewProps) {
  const router = useRouter();
  const { data: csvImport, isLoading, error } = useCsvImport(storePublicId, importId);
  // Downloading the file is admin-only, like exports.
  const { isAdmin } = useStoreAccess(storePublicId);
  const download = useDownloadCsvImport(storePublicId);
  const listHref = csvImport && `/admin/stores/${storePublicId}/${csvImport.type}`;
  const historyHref = `/admin/stores/${storePublicId}/imports`;
  // Imports are deleted after 7 days, so an old link finds nothing.
  const notFound = useRedirectWhenMissing(error, historyHref, "Import");

  if (notFound) return null;

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <Button onClick={() => router.back()} variant="ghost" size="icon" aria-label="Back">
          <ArrowLeft />
        </Button>
        <div className="min-w-0">
          <h1 className="text-xl font-semibold">
            {csvImport ? `Import ${csvImport.type}` : "Import"}
          </h1>
          {csvImport && (
            <p className="text-sm text-muted-foreground truncate">
              {csvImport.fileName} · {csvImport.lineCount} lines
              {csvImport.createdBy && ` · by ${csvImport.createdBy.name}`} ·{" "}
              {moment(csvImport.createdAt).format("D MMM YYYY, h:mm A")}
            </p>
          )}
          <p className="text-xs text-muted-foreground">
            {csvImport && !csvImport.fileAvailable
              ? "The file was deleted after 7 days; this import stays in your history."
              : "The uploaded file can be downloaded for 7 days, then it is deleted."}
          </p>
        </div>
        <div className="ml-auto flex shrink-0 gap-2">
          {csvImport?.fileAvailable && isAdmin && (
            <Button
              variant="outline"
              size="sm"
              className="gap-1.5"
              onClick={() => download.mutate(csvImport.publicId)}
              disabled={download.isPending}
            >
              <Download className="size-3.5" />
              Download file
            </Button>
          )}
          <Button variant="outline" size="sm" asChild>
            <Link href={historyHref}>Imports & exports</Link>
          </Button>
        </div>
      </div>

      {isLoading && <Skeleton className="h-80 rounded-2xl" />}
      {error && !csvImport && (
        <p className="text-sm text-destructive">
          This import could not be loaded.{" "}
          <Link href={historyHref} className="underline">
            Back to imports & exports
          </Link>
        </p>
      )}

      {csvImport?.status === "draft" && listHref && (
        <MatchColumns storePublicId={storePublicId} csvImport={csvImport} listHref={listHref} />
      )}

      {(csvImport?.status === "waiting" || csvImport?.status === "processing") && (
        <div className="flex flex-col items-center justify-center gap-2 rounded-2xl border border-border bg-card py-16">
          <Loader2 className="h-10 w-10 animate-spin text-muted-foreground" />
          <p className="text-sm font-medium">
            {csvImport.status === "waiting" ? "Waiting to start..." : "Importing..."}
          </p>
          <p className="text-xs text-muted-foreground text-center px-4">
            You can leave this page; the import keeps running.
          </p>
        </div>
      )}

      {csvImport?.status === "completed" && listHref && (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-border bg-card py-12 px-4">
          <CheckCircle2 className="h-12 w-12 text-green-500 mb-4" />
          <h3 className="text-lg font-semibold">Import Successful</h3>
          <p className="text-sm text-muted-foreground text-center mt-2">
            Imported {csvImport.importedCount} records successfully.
            {csvImport.skippedCount > 0 && ` Skipped ${csvImport.skippedCount} records.`}
          </p>
          <Button asChild className="mt-6">
            <Link href={listHref}>Back to {csvImport.type}</Link>
          </Button>
        </div>
      )}

      {csvImport?.status === "failed" && listHref && (
        <div className="space-y-4 rounded-2xl border border-border bg-card p-4 sm:p-6">
          <div className="flex items-center gap-2 text-destructive">
            <AlertCircle className="h-5 w-5" />
            <h3 className="text-base font-semibold">Import Failed</h3>
          </div>
          <p className="text-sm text-muted-foreground">
            {csvImport.error ??
              "No data was imported. Please fix the errors below in your CSV file and try again."}
          </p>

          {csvImport.errors?.length ? (
            <div className="overflow-hidden rounded-md border border-border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Row</TableHead>
                    <TableHead>Field</TableHead>
                    <TableHead>Message</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {csvImport.errors.map((error, idx) => (
                    <TableRow key={idx}>
                      <TableCell>{error.row}</TableCell>
                      <TableCell>{error.field ?? "—"}</TableCell>
                      <TableCell className="whitespace-normal text-muted-foreground">
                        {error.message}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
              {(csvImport.errorCount ?? 0) > csvImport.errors.length && (
                <p className="p-3 text-sm text-muted-foreground">
                  …and {(csvImport.errorCount ?? 0) - csvImport.errors.length} more.
                </p>
              )}
            </div>
          ) : null}

          <Button asChild>
            <Link href={listHref}>Upload another file</Link>
          </Button>
        </div>
      )}
    </div>
  );
}

/**
 * One table column per CSV column: its field on top, the file's lines below.
 * Mapped columns are tinted, skipped ones muted.
 */
function MatchColumns({
  storePublicId,
  csvImport,
  listHref,
}: {
  storePublicId: string;
  csvImport: CsvImport;
  listHref: string;
}) {
  // A draft's view always has its columns and preview.
  const columns = csvImport.columns ?? [];
  const [mapping, setMapping] = useState(() =>
    columns.map((_, i) => csvImport.mapping[i] ?? null),
  );
  const [hasHeader, setHasHeader] = useState(csvImport.hasHeader ?? true);
  const start = useStartCsvImport(storePublicId);
  const productTemplate = useDownloadProductTemplate(storePublicId);
  const customerTemplate = useDownloadCustomerTemplate(storePublicId);
  const template = csvImport.type === "products" ? productTemplate : customerTemplate;
  const lines = [columns, ...(csvImport.preview ?? [])];

  // The API's mapping rules: every required field once, no field twice.
  const used = mapping.filter((field): field is string => field !== null);
  const duplicate = used.find((field, i) => used.indexOf(field) !== i);
  const missing = csvImport.requiredFields.filter((field) => !used.includes(field));
  let mappingProblem: string | null = null;
  if (missing.length) mappingProblem = `Choose a column for: ${missing.join(", ")}.`;
  if (duplicate) mappingProblem = `"${duplicate}" is chosen for more than one column.`;

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <div className="flex items-center justify-between gap-4">
          <p className="text-sm font-medium">Match columns to fields</p>
          <Button
            variant="link"
            size="sm"
            className="px-0 text-muted-foreground"
            onClick={() => template.mutate()}
          >
            Download an example file
          </Button>
        </div>
        <div className="overflow-hidden rounded-xl border border-border bg-card">
          <Table className="text-nowrap">
            <TableHeader>
              <TableRow>
                {mapping.map((field, i) => (
                  <TableHead key={i} className={cn("p-2", field && "bg-primary/10")}>
                    <NativeSelect
                      size="sm"
                      aria-label={`Field for column ${i + 1}`}
                      value={field ?? ""}
                      onChange={(e) =>
                        setMapping((prev) =>
                          prev.map((f, j) => (j === i ? e.target.value || null : f)),
                        )
                      }
                      className="min-w-40"
                    >
                      <NativeSelectOption value="">Don&apos;t import</NativeSelectOption>
                      {csvImport.fields.map((option) => (
                        <NativeSelectOption key={option} value={option}>
                          {csvImport.requiredFields.includes(option)
                            ? `${option} (required)`
                            : option}
                        </NativeSelectOption>
                      ))}
                    </NativeSelect>
                  </TableHead>
                ))}
              </TableRow>
            </TableHeader>
            <TableBody>
              {lines.map((line, lineIndex) => (
                <TableRow
                  key={lineIndex}
                  // Line 1 is left out when it's a header.
                  className={cn(lineIndex === 0 && hasHeader && "line-through opacity-50")}
                >
                  {mapping.map((field, i) => (
                    <TableCell
                      key={i}
                      className={cn(field ? "bg-primary/5" : "text-muted-foreground opacity-60")}
                    >
                      {line[i] ?? ""}
                    </TableCell>
                  ))}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </div>

      <div className="space-y-2">
        <p className="text-sm font-medium">
          Do you want to import the first line of the CSV file?
        </p>
        <p className="text-xs text-muted-foreground">
          Choose No if line 1 is the header (column names), as it usually is.
        </p>
        <RadioGroup
          value={hasHeader ? "no" : "yes"}
          onValueChange={(value) => setHasHeader(value === "no")}
          className="flex gap-6"
        >
          <div className="flex items-center gap-2">
            <RadioGroupItem value="yes" id="import-first-line-yes" />
            <Label htmlFor="import-first-line-yes" className="font-normal">Yes</Label>
          </div>
          <div className="flex items-center gap-2">
            <RadioGroupItem value="no" id="import-first-line-no" />
            <Label htmlFor="import-first-line-no" className="font-normal">No</Label>
          </div>
        </RadioGroup>
      </div>

      {mappingProblem && <p className="text-sm text-muted-foreground">{mappingProblem}</p>}
      {start.error && (
        <p className="flex items-start gap-2 text-sm text-destructive">
          <AlertCircle className="h-4 w-4 mt-0.5 shrink-0" />
          {start.error.message}
        </p>
      )}

      <div className="flex flex-wrap gap-2">
        <Button
          onClick={() => start.mutate({ importId: csvImport.publicId, mapping, hasHeader })}
          disabled={mappingProblem !== null || start.isPending}
        >
          {start.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          Import file
        </Button>
        <Button variant="outline" asChild>
          <Link href={listHref}>Cancel</Link>
        </Button>
      </div>
    </div>
  );
}
