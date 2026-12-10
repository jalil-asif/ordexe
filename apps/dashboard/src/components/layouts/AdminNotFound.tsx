"use client";

import { NotFoundState } from "@ordexe/ui/components/not-found-state";

/**
 * An unknown address inside the signed-in app: keep people one click from their stores.
 * Shown by app/(app)/admin/not-found.tsx, which loads it only when a 404 is drawn.
 */
export default function AdminNotFound() {
  return (
    <NotFoundState
      title="That page isn't in your dashboard."
      description="It may have moved. Your stores and data are safe."
      action={{ href: "/admin/stores", label: "Go to my stores" }}
    />
  );
}
