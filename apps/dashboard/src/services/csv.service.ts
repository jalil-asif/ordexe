import { api, apiClient } from "@ordexe/shared/lib/https";

export interface CsvImportError {
  row: number;
  field?: string;
  message: string;
}

export type CsvImportType = "products" | "customers";

export type CsvImportStatus = "draft" | "waiting" | "processing" | "completed" | "failed";

/**
 * An uploaded CSV: a draft to map, then queued and run. All or nothing: a
 * failed import saved no rows.
 */
export interface CsvImport {
  publicId: string;
  type: CsvImportType;
  status: CsvImportStatus;
  fileName: string;
  lineCount: number;
  hasHeader: boolean | null;
  /** A draft's only, read from the file: the cells of its first line. */
  columns?: string[];
  /** A draft's only: up to 10 lines after the first. */
  preview?: string[][];
  /** What a column can be imported as. */
  fields: string[];
  requiredFields: string[];
  /** A field per column, null for none; for a draft, the API's suggestion. */
  mapping: (string | null)[];
  importedCount: number;
  skippedCount: number;
  /** All errors; `errors` lists the first 100. */
  errorCount: number | null;
  errors: CsvImportError[] | null;
  /** Why the whole import failed (e.g. a plan limit), when it isn't row errors. */
  error: string | null;
  createdBy: { name: string } | null;
  createdAt: string;
  startedAt: string | null;
  finishedAt: string | null;
  /** The uploaded file is kept 7 days, then deleted; the import stays as history. */
  fileAvailable: boolean;
}

export interface CsvImportStart {
  mapping: (string | null)[];
  hasHeader: boolean;
}

// ----------------------------------------------------------------------------
// EXPORT
// ----------------------------------------------------------------------------

function downloadBlob(blob: Blob, filename: string) {
  const url = window.URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.style.display = "none";
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  setTimeout(() => {
    window.URL.revokeObjectURL(url);
    document.body.removeChild(a);
  }, 1000);
}

export type CsvExportType = "products" | "orders" | "customers";

/**
 * Queues an export of everything of `type` (list filters don't apply); the
 * API emails the caller a download link and answers with what to tell them.
 */
export const exportCsv = (storePublicId: string, type: CsvExportType) =>
  api.post<{ message: string }>(`/stores/${storePublicId}/csv/export/${type}`);

// ----------------------------------------------------------------------------
// HISTORY: the last 7 days; older imports and exports are deleted with their files.
// ----------------------------------------------------------------------------

export type CsvExportStatus = "waiting" | "processing" | "completed" | "failed";

export interface CsvExport {
  publicId: string;
  type: CsvExportType;
  status: CsvExportStatus;
  rowCount: number | null;
  error: string | null;
  requestedBy: { name: string } | null;
  createdAt: string;
  finishedAt: string | null;
  /** When the download link stops working. */
  expiresAt: string | null;
  /** The file is kept 7 days, then deleted; the export stays as history. */
  fileAvailable: boolean;
}

export type CsvImportSummary = Pick<
  CsvImport,
  | "publicId"
  | "type"
  | "status"
  | "fileName"
  | "lineCount"
  | "importedCount"
  | "skippedCount"
  | "errorCount"
  | "error"
  | "createdBy"
  | "createdAt"
  | "finishedAt"
  | "fileAvailable"
>;

export const getCsvImports = (storePublicId: string) =>
  api.get<{ data: CsvImportSummary[] }>(`/stores/${storePublicId}/csv/imports`);

export const getCsvExports = (storePublicId: string) =>
  api.get<{ data: CsvExport[] }>(`/stores/${storePublicId}/csv/exports`);

/** A signed link to a completed export's file, valid until its `expiresAt`. */
export const getCsvExportDownload = (storePublicId: string, exportId: string) =>
  api.get<{ url: string }>(
    `/stores/${storePublicId}/csv/exports/${encodeURIComponent(exportId)}/download`,
  );

// ----------------------------------------------------------------------------
// TEMPLATES
// ----------------------------------------------------------------------------

export const downloadProductTemplate = async (storePublicId: string) => {
  const response = await apiClient.get(
    `/stores/${storePublicId}/csv/template/products`,
    {
      responseType: "blob",
    },
  );
  downloadBlob(response.data, "products-example.csv");
};

export const downloadCustomerTemplate = async (storePublicId: string) => {
  const response = await apiClient.get(
    `/stores/${storePublicId}/csv/template/customers`,
    {
      responseType: "blob",
    },
  );
  downloadBlob(response.data, "customers-example.csv");
};

// ----------------------------------------------------------------------------
// IMPORT
// ----------------------------------------------------------------------------

const csvImports = (storePublicId: string) => `/stores/${storePublicId}/csv/imports`;

/** Uploads a CSV as a draft to map; nothing is imported yet. */
export const uploadCsvImport = (storePublicId: string, type: CsvImportType, file: File) => {
  const formData = new FormData();
  formData.append("file", file);
  return api.post<CsvImport>(`${csvImports(storePublicId)}/${type}`, formData);
};

export const getCsvImport = (storePublicId: string, importId: string) =>
  api.get<CsvImport>(`${csvImports(storePublicId)}/${encodeURIComponent(importId)}`);

/** A 5-minute signed link to the file an import was uploaded with; admins only. */
export const getCsvImportDownload = (storePublicId: string, importId: string) =>
  api.get<{ url: string }>(
    `${csvImports(storePublicId)}/${encodeURIComponent(importId)}/download`,
  );

/** Queues a draft with its mapping. */
export const startCsvImport = (storePublicId: string, importId: string, body: CsvImportStart) =>
  api.post<CsvImport>(
    `${csvImports(storePublicId)}/${encodeURIComponent(importId)}/start`,
    body,
  );
