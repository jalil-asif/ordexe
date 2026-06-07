type FetchOptions = RequestInit & {
  auth?: boolean;
};

export class ApiError extends Error {
  status: number;
  data: unknown;

  constructor(message: string, status: number, data: unknown) {
    super(message);
    this.status = status;
    this.data = data;
  }
}

export async function apiFetch<T = unknown>(
  endpoint: string,
  options: FetchOptions = {},
): Promise<T> {
  const { auth, ...fetchOptions } = options;
  const res = await fetch(
    `${process.env.NEXT_PUBLIC_API_BASE_URL}${endpoint}`,
    {
      ...fetchOptions,
      headers: {
        "Content-Type": "application/json",
        ...(auth && { Authorization: `Bearer ${process.env.API_TOKEN}` }),
        ...fetchOptions.headers,
      },
    },
  );

  if (!res.ok) {
    const errorBody = await res.json().catch(() => null);

    throw new ApiError(
      errorBody?.message || "API Error",
      res.status,
      errorBody,
    );
  }

  if (res.status === 204) {
    return undefined as T;
  }

  return res.json() as Promise<T>;
}
