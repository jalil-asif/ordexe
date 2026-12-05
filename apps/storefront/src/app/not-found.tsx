import Image from "next/image";
import { ArrowRight, PackageSearch } from "lucide-react";
import { Button } from "@ordexe/ui/components/button";
import { APP_URL } from "@ordexe/shared/lib/constants";
import { formatStoreAddress } from "@ordexe/shared/lib/storefront-host";

/**
 * A path outside any store, or a store that does not exist. A missing product
 * or category inside a store has its own not-found.
 */
export default function NotFound() {
  return (
    <div className="flex min-h-dvh flex-col bg-background text-foreground">
      <title>Page not found</title>
      <header className="flex items-center gap-2.5 px-6 py-5 sm:px-10 sm:py-6">
        <Image
          src="/images/logo/logo.svg"
          alt=""
          width={32}
          height={32}
          className="size-7 sm:size-8"
        />
        <span className="font-heading text-lg font-semibold tracking-tight sm:text-xl">
          Ordexe
        </span>
      </header>

      <main className="flex flex-1 items-center justify-center px-6 pb-20 sm:pb-24">
        <div className="flex w-full max-w-md flex-col items-center text-center">
          {/* An empty parcel with a magnifier, in a dashed ring. */}
          <div className="relative flex size-40 items-center justify-center">
            <span className="absolute inset-0 rounded-full border border-dashed border-muted-foreground/30" />
            <span className="absolute inset-4 rounded-full bg-muted" />
            <span className="relative flex size-20 items-center justify-center rounded-full border border-border bg-card shadow-md">
              <PackageSearch className="size-9 stroke-[1.5] text-primary" />
            </span>
            <span className="absolute left-[82%] top-[12%] size-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary" />
            <span className="absolute left-[12%] top-[82%] size-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary/35" />
          </div>

          <p className="mt-7 inline-flex h-7 items-center rounded-full bg-muted px-3 font-mono text-xs font-medium tracking-[0.14em] text-muted-foreground">
            404
          </p>
          <h1 className="mt-4 font-heading text-4xl font-semibold leading-tight tracking-tight sm:text-5xl">
            Page not found
          </h1>
          <p className="mt-3 text-base text-muted-foreground sm:text-lg">
            This page doesn&apos;t exist or has moved.
          </p>

          {/* Plain link: "/" on this host would come straight back here. */}
          <Button
            asChild
            size="lg"
            className="mt-8 h-12 w-full px-7 text-base sm:w-auto"
          >
            <a href={APP_URL || "/"}>
              Go to Ordexe
              <ArrowRight />
            </a>
          </Button>

          <p className="mt-10 max-w-xs text-sm leading-8 text-muted-foreground">
            Looking for a store? Store addresses look like{" "}
            <code className="whitespace-nowrap rounded-md border border-border bg-subtle px-2 py-0.5 font-mono text-[13px] font-medium text-foreground">
              {formatStoreAddress("storename")}
            </code>
          </p>
        </div>
      </main>
    </div>
  );
}
