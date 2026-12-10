import type { Metadata } from "next";
import React, { Suspense } from "react";
import { GuestGuard } from "@/components/guards/GuestGuard";
import { FullPageLoader } from "@/components/guards/FullPageLoader";

// Sign-in pages are never for search results.
export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

/** GuestGuard reads search params, so it needs a Suspense boundary. */
export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Suspense fallback={<FullPageLoader />}>
      <GuestGuard>{children}</GuestGuard>
    </Suspense>
  );
}
