import { notFound } from "next/navigation";

// Without this, an unknown /admin address (a store's pages too) shows the
// marketing 404 instead of admin/not-found.tsx.
export default function UnknownAdminPage() {
  notFound();
}
