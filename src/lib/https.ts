import axios, {
  AxiosError,
  AxiosHeaders,
  type AxiosRequestConfig,
  type AxiosResponse,
} from "axios";

export class ApiError extends Error {
  readonly status: number;
  readonly data: unknown;

  constructor(message: string, status = 500, data?: unknown) {
    super(message);

    this.name = "ApiError";
    this.status = status;
    this.data = data;
  }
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

/**
 * Request Interceptor
 * Attach authentication here.
 * Replace this later with Auth.js, cookies(), Clerk, etc.
 */
apiClient.interceptors.request.use(
  async (config) => {
    if (typeof window === "undefined") {
      const token = process.env.API_TOKEN;

      if (token) {
        const headers = AxiosHeaders.from(config.headers);
        headers.set("Authorization", `Bearer ${token}`);
        config.headers = headers;
      }
    }

    return config;
  },
  (error) => Promise.reject(error),
);

/**
 * Response Interceptor
 * Normalize every error into ApiError.
 */
interface ApiErrorResponse {
  message?: string;
  error?: string;
  detail?: string;
}
apiClient.interceptors.response.use(
  (response: AxiosResponse) => response,
  (error: AxiosError<ApiErrorResponse>) => {
    if (!error.response) {
      return Promise.reject(new ApiError("Network Error", 0));
    }

    const data = error.response.data;

    const message =
      data?.message ??
      data?.error ??
      data?.detail ??
      error.message ??
      "Unknown Error";

    return Promise.reject(new ApiError(message, error.response.status, data));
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
