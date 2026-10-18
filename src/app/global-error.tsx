"use client";

/**
 * Replaces the root layout when it fails, so it renders its own document and
 * cannot rely on global styles or components; inline styles only.
 */
export default function GlobalError({
  error,
  retry,
}: {
  error: Error & { digest?: string };
  retry: () => void;
}) {
  return (
    <html lang="en">
      <body
        style={{
          margin: 0,
          minHeight: "100dvh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontFamily: "system-ui, sans-serif",
          colorScheme: "light dark",
          padding: "1rem",
          textAlign: "center",
        }}
      >
        <title>Something went wrong - Ordexe</title>
        <main style={{ maxWidth: 360 }}>
          <h1 style={{ fontSize: "1.25rem", marginBottom: "0.5rem" }}>
            Something went wrong
          </h1>
          <p style={{ opacity: 0.7, lineHeight: 1.5, marginBottom: "1.5rem" }}>
            Ordexe couldn&apos;t load this page. Please try again in a moment.
          </p>
          <button
            type="button"
            onClick={() => retry()}
            style={{
              padding: "0.6rem 1.4rem",
              borderRadius: 8,
              border: "1px solid currentColor",
              background: "transparent",
              color: "inherit",
              cursor: "pointer",
              fontSize: "0.95rem",
            }}
          >
            Try again
          </button>
          {error.digest && (
            <p style={{ opacity: 0.5, fontSize: "0.75rem", marginTop: "1.5rem" }}>
              Reference: {error.digest}
            </p>
          )}
        </main>
      </body>
    </html>
  );
}
