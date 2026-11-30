import type { Metadata } from "next";

export const metadata: Metadata = {
  title: {
    // Each page names itself: "Products | Ordexe".
    template: "%s | Ordexe",
    default: "Admin | Ordexe - Manage all your storefronts and orders.",
  },
  description:
    "Manage all your storefronts and orders.",
};

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
