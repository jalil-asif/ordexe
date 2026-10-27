import axios, {
  AxiosError,
  type AxiosRequestConfig,
  type AxiosResponse,
} from "axios";
import { internalApiHeaders } from "@/lib/internal-api";

export interface ApiErrorDetail {
  field: string;
  message: string;
}

export interface ApiErrorPayload {
  success?: boolean;
  code?: string;
  message?: string;
  error?: string;
  detail?: string;
  status?: number;
  timestamp?: string;
  details?: ApiErrorDetail[];
  [key: string]: unknown;
}

export class ApiError extends Error implements ApiErrorPayload {
  readonly success?: boolean;
  readonly code?: string;
  readonly status: number;
  readonly timestamp?: string;
  readonly details?: ApiErrorDetail[];
  readonly data?: ApiErrorPayload;
  [key: string]: unknown;

  constructor(payload: ApiErrorPayload = {}, status = 500) {
    super(payload.message ?? payload.error ?? payload.detail ?? "Unknown Error");
    this.name = "ApiError";
    this.status = payload.status ?? status;
    this.success = payload.success;
    this.code = payload.code;
    this.timestamp = payload.timestamp;
    this.details = payload.details;
    this.data = payload;
  }
}

/**
 * Field-level validation messages from the API, one per line, for toast
 * descriptions. Returns undefined when the error carries no details.
 */
export function formatApiErrorDetails(error: unknown): string | undefined {
  if (!(error instanceof ApiError) || !error.details?.length) return undefined;

  return error.details
    .map(({ field, message }) => (field ? `${field}: ${message}` : message))
    .join("\n");
}

export type RequestOptions = AxiosRequestConfig;

export const apiClient = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_BASE_URL,
  timeout: 15_000,
  withCredentials: true,
  headers: {
    Accept: "application/json",
  },
});

apiClient.interceptors.request.use((config) => {
  for (const [name, value] of Object.entries(internalApiHeaders())) {
    config.headers.set(name, value);
  }
  return config;
});

/**
 * File downloads use `responseType: "blob"`, so their JSON error bodies
 * arrive as a Blob and must be parsed to keep the message and code.
 */
async function readErrorPayload(
  data: ApiErrorPayload | Blob | undefined,
): Promise<ApiErrorPayload | undefined> {
  if (typeof Blob !== "undefined" && data instanceof Blob) {
    try {
      return JSON.parse(await data.text()) as ApiErrorPayload;
    } catch {
      return undefined;
    }
  }
  return data as ApiErrorPayload | undefined;
}

/**
 * Response Interceptor
 * Normalize every error into ApiError.
 */
apiClient.interceptors.response.use(
  (response: AxiosResponse) => response,
  async (error: AxiosError<ApiErrorPayload | Blob>) => {
    if (!error.response) {
      return Promise.reject(
        new ApiError({ message: "Network Error", status: 0 }, 0),
      );
    }

    return Promise.reject(
      new ApiError(
        (await readErrorPayload(error.response.data)) ?? {
          message: error.message,
        },
        error.response.status,
      ),
    );
  },
);

/**
 * Generic request function
 */
export async function apiFetch<T>(
  url: string,
  options: RequestOptions = {},
): Promise<T> {
  const response = await apiClient.request<T>({
    url,
    ...options,
  });

  if (response.status === 204) {
    return undefined as T;
  }

  return response.data;
}

/**
 * Convenience methods
 */
export const api = {
  get<T>(url: string, config?: RequestOptions) {
    return apiFetch<T>(url, {
      ...config,
      method: "GET",
    });
  },

  post<T>(url: string, data?: unknown, config?: RequestOptions) {
    return apiFetch<T>(url, {
      ...config,
      method: "POST",
      data,
    });
  },

  put<T>(url: string, data?: unknown, config?: RequestOptions) {
    return apiFetch<T>(url, {
      ...config,
      method: "PUT",
      data,
    });
  },

  patch<T>(url: string, data?: unknown, config?: RequestOptions) {
    return apiFetch<T>(url, {
      ...config,
      method: "PATCH",
      data,
    });
  },

  delete<T>(url: string, config?: RequestOptions) {
    return apiFetch<T>(url, {
      ...config,
      method: "DELETE",
    });
  },
};
