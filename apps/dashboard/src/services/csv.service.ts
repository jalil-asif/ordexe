import { apiClient } from "@ordexe/shared/lib/https";
import { ProductsQuery } from "@ordexe/shared/types/product";
import { OrdersQuery } from "@ordexe/shared/types/order";
import { CustomersQuery } from "@ordexe/shared/types/customer";

export interface CsvImportError {
  row: number;
  field?: string;
  message: string;
}

export interface CsvImportResult {
  success: boolean;
  total: number;
  imported: number;
  skipped: number;
  errors: CsvImportError[];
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

function extractFilename(
  headers: Record<string, unknown>,
  fallback: string,
): string {
  const disposition = headers["content-disposition"];
  if (typeof disposition === "string" && disposition.includes("filename=")) {
    return disposition.split("filename=")[1]?.replace(/"/g, "") || fallback;
  }
  return fallback;
}

export const exportProducts = async (
  storePublicId: string,
  query?: ProductsQuery,
) => {
  const params = new URLSearchParams();
  if (query) {
    Object.entries(query).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== "") {
        params.append(key, String(value));
      }
    });
  }
  const url = `/stores/${storePublicId}/csv/export/products?${params.toString()}`;
  const response = await apiClient.get(url, { responseType: "blob" });
  const filename = extractFilename(response.headers, "products.csv");
  downloadBlob(response.data, filename);
};

export const exportOrders = async (storePublicId: string, query?: OrdersQuery) => {
  const params = new URLSearchParams();
  if (query) {
    Object.entries(query).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== "") {
        params.append(key, String(value));
      }
    });
  }
  const url = `/stores/${storePublicId}/csv/export/orders?${params.toString()}`;
  const response = await apiClient.get(url, { responseType: "blob" });
  const filename = extractFilename(response.headers, "orders.csv");
  downloadBlob(response.data, filename);
};

export const exportCustomers = async (
  storePublicId: string,
  query?: CustomersQuery,
) => {
  const params = new URLSearchParams();
  if (query) {
    Object.entries(query).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== "") {
        params.append(key, String(value));
      }
    });
  }
  const url = `/stores/${storePublicId}/csv/export/customers?${params.toString()}`;
  const response = await apiClient.get(url, { responseType: "blob" });
  const filename = extractFilename(response.headers, "customers.csv");
  downloadBlob(response.data, filename);
};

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
  downloadBlob(response.data, "products-template.csv");
};

export const downloadCustomerTemplate = async (storePublicId: string) => {
  const response = await apiClient.get(
    `/stores/${storePublicId}/csv/template/customers`,
    {
      responseType: "blob",
    },
  );
  downloadBlob(response.data, "customers-template.csv");
};

// ----------------------------------------------------------------------------
// IMPORT
// ----------------------------------------------------------------------------

export const importProducts = async (
  storePublicId: string,
  file: File,
): Promise<CsvImportResult> => {
  const formData = new FormData();
  formData.append("file", file);
  const response = await apiClient.post<CsvImportResult>(
    `/stores/${storePublicId}/csv/import/products`,
    formData,
  );
  return response.data;
};

export const importCustomers = async (
  storePublicId: string,
  file: File,
): Promise<CsvImportResult> => {
  const formData = new FormData();
  formData.append("file", file);
  const response = await apiClient.post<CsvImportResult>(
    `/stores/${storePublicId}/csv/import/customers`,
    formData,
  );
  return response.data;
};
