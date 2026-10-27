import type { Metadata } from "next";
import { notFound } from "next/navigation";

export const metadata: Metadata = {
  title: "Domain not connected",
  robots: { index: false, follow: false },
};

/**
 * Target of the proxy rewrite for hosts with no store. Throws before
 * streaming starts so the response is a real 404 (rendered by not-found.tsx).
 */
export default function DomainNotConnectedPage() {
  notFound();
}
