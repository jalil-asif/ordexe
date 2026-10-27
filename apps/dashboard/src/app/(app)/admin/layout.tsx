import type { Metadata } from "next";

export const metadata: Metadata = {
  title:
    "Admin | Ordexe - Manage all your storefronts, orders, and payment configurations.",
  description:
    "Manage all your storefronts, orders, and payment configurations.",
};

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
