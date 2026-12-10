import { notFound } from "next/navigation";

// Without this, an unknown path inside a store shows the app's plain 404 page.
// This one shows [storeSlug]/not-found.tsx, with the store's name and colour.
export default function UnknownStorePage() {
  notFound();
}
