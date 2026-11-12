import axios, {
  AxiosError,
  type AxiosRequestConfig,
  type AxiosResponse,
} from "axios";
import { internalApiHeaders } from "./internal-api";

/** One message per input, e.g. `{ slug: "This slug is taken" }`. */
export type ApiFieldErrors = Record<string, string>;

/** The API's error body: `{ success: false, message, code }`. */
export interface ApiErrorPayload {
  success?: boolean;
  code?: string;
  /** A sentence, or one message per field for input errors. */
  message?: string | ApiFieldErrors;
  /** Data some errors carry, e.g. a plan limit's numbers. */
  details?: unknown;
}

export class ApiError extends Error {
  readonly code?: string;
  readonly status: number;
  /** Set when the API rejected specific fields. */
  readonly fields?: ApiFieldErrors;
  readonly data?: ApiErrorPayload;

  constructor(payload: ApiErrorPayload = {}, status = 500) {
    const fields = typeof payload.message === "object" ? payload.message : undefined;
    super(
      fields
        ? (Object.values(fields)[0] ?? "The provided data is invalid")
        : (payload.message as string | undefined) ?? "Unknown Error",
    );
    this.name = "ApiError";
    this.status = status;
    this.code = payload.code;
    this.fields = fields;
    this.data = payload;
  }
}

/**
 * The API's field messages, one per line, for toast descriptions. Undefined
 * for a single field: the error's message already says it.
 */
export function formatApiErrorDetails(error: unknown): string | undefined {
  const fields = error instanceof ApiError ? error.fields : undefined;
  if (!fields || Object.keys(fields).length < 2) return undefined;

  return Object.entries(fields)
    .map(([field, message]) => (field ? `${field}: ${message}` : message))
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
        new ApiError({ message: "Network Error" }, 0),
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
 * Generic request function. The API sends `{ success, message, data }`;
 * this returns `data`. File downloads (blobs) come as they are.
 */
export async function apiFetch<T>(
  url: string,
  options: RequestOptions = {},
): Promise<T> {
  const response = await apiClient.request<{ data: T } | T>({
    url,
    ...options,
  });

  if (response.status === 204) {
    return undefined as T;
  }
  if (options.responseType === "blob") {
    return response.data as T;
  }

  return (response.data as { data: T }).data;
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
