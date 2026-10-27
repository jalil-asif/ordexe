"use client";

import { useEffect } from "react";
import { useRouter, usePathname, useSearchParams } from "next/navigation";
import { useAuth } from "@/hooks/use-auth";
import { ROUTES, isStorelessRoute } from "@/lib/auth/routes";
import { FullPageLoader } from "./FullPageLoader";
import { ErrorState } from "@ordexe/ui/components/error-state";

/**
 * Client-side guard for protected routes.
 *
 * - Verifies the JWT via the useAuth hook (which calls GET /auth/user)
 * - Shows a loading skeleton while verifying
 * - Redirects to /signin if not authenticated
 * - Renders children only when auth is confirmed
 */
export function AuthGuard({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, isLoading, isUnavailable, retry, user } =
    useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  useEffect(() => {
    // If we've finished loading and the user is signed out (not merely
    // unable to reach the API)
    if (!isLoading && !isAuthenticated && !isUnavailable) {
      // Preserve the intended destination in callbackUrl
      let callbackUrl = pathname;
      const params = searchParams.toString();
      if (params) {
        callbackUrl += `?${params}`;
      }

      // Don't append callbackUrl if they were just trying to go to the default dashboard
      // to keep URLs clean
      const redirectUrl =
        callbackUrl === ROUTES.DEFAULT_AUTHENTICATED
          ? ROUTES.SIGNIN
          : `${ROUTES.SIGNIN}?callbackUrl=${encodeURIComponent(callbackUrl)}`;

      router.replace(redirectUrl);
    } else if (!isLoading && isAuthenticated && user) {
      // A user with no stores must onboard, unless they are opening an invitation
      const hasNoStores = !user.stores || user.stores.length === 0;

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

  // Show loader while checking auth, or while waiting for the router redirect to complete
  if (isLoading || !isAuthenticated) {
    return <FullPageLoader />;
  }

  // Prevent flash of protected content while redirecting to onboarding
  const hasNoStores = !user?.stores || user.stores.length === 0;
  if (hasNoStores && !isStorelessRoute(pathname)) {
    return <FullPageLoader />;
  }

  // Auth confirmed, render the protected content
  return <>{children}</>;
}
