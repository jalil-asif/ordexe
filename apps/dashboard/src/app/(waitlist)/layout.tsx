import type { Metadata } from "next";
import React from "react";

// Pre-launch waitlist variants; reachable by direct link only, so keep them
// out of search results.
export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

export default function WaitlistLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
