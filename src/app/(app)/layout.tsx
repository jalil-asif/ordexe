import { AuthGuard } from "@/components/guards/AuthGuard";

/**
 * Protects all routes under the (app) route group,
 * including /admin/* and /onboarding/*
 */
export default function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <AuthGuard>{children}</AuthGuard>;
}
