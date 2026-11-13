"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { ApiError } from "@ordexe/shared/lib/https";

/**
 * A record that isn't in the store (404) or a malformed id in the URL (400):
 * back to its list. Returns true while leaving, so the page can show nothing.
 */
export function useRedirectWhenMissing(error: unknown, listHref: string, label: string) {
  const router = useRouter();
  const notFound = error instanceof ApiError && (error.status === 404 || error.status === 400);

  useEffect(() => {
    if (!notFound) return;
    toast.error(`${label} not found`);
    router.replace(listHref);
  }, [notFound, label, listHref, router]);

  return notFound;
}
