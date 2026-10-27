import { Suspense } from "react";
import { AuthGuard } from "@/components/guards/AuthGuard";
import { FullPageLoader } from "@/components/guards/FullPageLoader";

/**
 * Protects all routes under the (app) route group,
 * including /admin/* and /onboarding/*.
 * AuthGuard reads search params, so it needs a Suspense boundary for
 * static prerendering.
 */
export default function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Suspense fallback={<FullPageLoader />}>
      <AuthGuard>{children}</AuthGuard>
    </Suspense>
  );
}
