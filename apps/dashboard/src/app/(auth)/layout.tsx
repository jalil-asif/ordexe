import React, { Suspense } from "react";
import { GuestGuard } from "@/components/guards/GuestGuard";
import { FullPageLoader } from "@/components/guards/FullPageLoader";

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
