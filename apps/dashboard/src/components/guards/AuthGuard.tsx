"use client";

import { useEffect } from "react";
import { useRouter, usePathname, useSearchParams } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/hooks/use-auth";
import { isStorelessRoute } from "@/lib/auth/routes";
import { signOut } from "@/lib/auth/sign-out";
import { FullPageLoader } from "./FullPageLoader";
import { ErrorState } from "@ordexe/ui/components/error-state";

/**
 * Client-side guard for protected routes.
 *
 * - Verifies the JWT via the useAuth hook (which calls GET /auth/user)
 * - Shows a loading skeleton while verifying
 * - Signs the user out if the session is missing, expired or revoked
 * - Renders children only when auth is confirmed
 */
export function AuthGuard({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, isLoading, isUnavailable, retry, user } =
    useAuth();
  const router = useRouter();
  const queryClient = useQueryClient();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  useEffect(() => {
    // If we've finished loading and the user is signed out (not merely
    // unable to reach the API)
    if (!isLoading && !isAuthenticated && !isUnavailable) {
      // Clears the dead cookie too, and comes back here after signing in
      const params = searchParams.toString();
      void signOut(queryClient, params ? `${pathname}?${params}` : pathname);
    } else if (!isLoading && isAuthenticated && user) {
      // A user with no stores must onboard, unless they are opening an
      // invitation; one paused in a store sees it on the stores page.
      const hasNoStores = !user.stores?.length && !user.suspendedStores?.length;

      if (hasNoStores && !isStorelessRoute(pathname)) {
        router.replace("/onboarding");
      }
    }
  }, [
    isLoading,
    isAuthenticated,
    isUnavailable,
    user,
    pathname,
    searchParams,
    router,
    queryClient,
  ]);

  if (!isLoading && isUnavailable) {
    return (
      <ErrorState
        title="Can't reach Ordexe"
        description="We couldn't connect to our servers. Check your internet connection and try again; you are still signed in."
        onRetry={() => void retry()}
        backHref="/"
        backLabel="Return to Home"
      />
    );
  }

  // Show loader while checking auth, or while signing out
  if (isLoading || !isAuthenticated) {
    return <FullPageLoader />;
  }

  // Prevent flash of protected content while redirecting to onboarding
  const hasNoStores = !user?.stores?.length && !user?.suspendedStores?.length;
  if (hasNoStores && !isStorelessRoute(pathname)) {
    return <FullPageLoader />;
  }

  // Auth confirmed, render the protected content
  return <>{children}</>;
}
