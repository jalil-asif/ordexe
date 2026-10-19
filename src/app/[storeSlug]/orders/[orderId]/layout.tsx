import type { Metadata } from "next";

// The order pages are reachable only by their link; keep them out of search.
export const metadata: Metadata = {
  title: "Your order",
  robots: { index: false, follow: false },
};

export default function OrderLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
