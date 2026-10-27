import { StorefrontEmptyState } from "@/components/features/storefront/shared/StorefrontEmptyState";

/** A path outside any store; store pages have their own not-found. */
export default function NotFound() {
  return (
    <div className="flex min-h-dvh items-center justify-center px-4">
      <StorefrontEmptyState
        icon="🔍"
        title="Page not found"
        description="This page doesn't exist or has moved."
      />
    </div>
  );
}
