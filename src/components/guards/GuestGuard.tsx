"use client";

import { useEffect } from "react";
import { useRouter, useSearchParams, usePathname } from "next/navigation";
import { useAuth } from "@/hooks/use-auth";
import { ROUTES, isAuthRoute } from "@/lib/auth/routes";
import { FullPageLoader } from "./FullPageLoader";

/**
 * Client-side guard for auth routes (signin, signup).
 *
 * - If user is already authenticated, redirects them to the dashboard
 * - Shows loading skeleton while checking
 * - Renders children (login form) only if NOT authenticated
 */
export function GuestGuard({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, isLoading } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();
  const pathname = usePathname();



  // If this isn't an auth route (e.g. it's /signout), we don't want to enforce guest mode
  const isAuth = isAuthRoute(pathname);

  useEffect(() => {
    // If we've finished loading, the user IS authenticated, and they are on an auth page (signin/signup)
    if (isAuth && !isLoading && isAuthenticated) {

      // If there was a callbackUrl in the query params, redirect there instead
      const callbackUrl = searchParams.get("callbackUrl");
      const redirectUrl = callbackUrl
        ? decodeURIComponent(callbackUrl)
        : ROUTES.DEFAULT_AUTHENTICATED;

      router.replace(redirectUrl);
    }
  }, [isAuth, isLoading, isAuthenticated, searchParams, router]);

  // If not an auth route, just pass through
  if (!isAuth) {
    return <>{children}</>;
  }

  // Show loader while checking auth, or while waiting for the router redirect to complete
  if (isLoading || isAuthenticated) {
    return <FullPageLoader />;
  }

  // Not authenticated, safe to show the login form
  return <>{children}</>;
}
