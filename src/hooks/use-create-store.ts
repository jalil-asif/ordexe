"use client";

import { useMutation } from "@tanstack/react-query";
import { createStore } from "@/services/store.service";
import type { CreateStorePayload } from "@/types/store";
import type { ApiError } from "@/lib/https";

export function useCreateStore(options?: {
  onSuccess?: (data: Awaited<ReturnType<typeof createStore>>) => void;
  onError?: (error: ApiError) => void;
}) {
  return useMutation({
    mutationFn: (payload: CreateStorePayload) => createStore(payload),
    onSuccess: options?.onSuccess,
    onError: options?.onError,
  });
}
