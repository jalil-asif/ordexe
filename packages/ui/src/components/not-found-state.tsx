import type { CSSProperties, ReactNode } from "react";
import Link from "next/link";
import { DEFAULT_BRAND_COLOR } from "@ordexe/shared/lib/constants";
import { readableOn } from "@ordexe/shared/lib/contrast";

interface NotFoundStateProps {
  title: string;
  description: string;
  /** The page's colour: the store's, or Ordexe's blue when left out. Any CSS colour. */
  accent?: string;
  /** Top left: a logo and a name. Use var(--nf-fg) and var(--nf-bg) for the logo's own colours. */
  brand?: ReactNode;
  /** The one way out. Another host is fine: a link to one is a plain page load. */
  action: { href: string; label: string };
  /** A line of small print under it. */
  hint?: ReactNode;
}

/**
 * A whole 404 page, with no header or footer: the marketing site, the
 * dashboard and the stores all use it. The page takes the store's colour, with
 * white or dark type, whichever reads better on it; a huge 404 runs off the
 * bottom edge.
 */
export function NotFoundState({
  title,
  description,
  accent = DEFAULT_BRAND_COLOR,
  brand,
  action,
  hint,
}: NotFoundStateProps) {
  const ink = readableOn(accent);
  const colours = { "--nf-bg": accent, "--nf-fg": ink } as CSSProperties;

  return (
    <main
      className="relative isolate flex min-h-dvh flex-col overflow-hidden bg-[var(--nf-bg)] px-6 py-7 text-[var(--nf-fg)] sm:px-14 sm:py-10"
      style={colours}
    >
      {brand && (
        <header className="font-heading text-lg font-semibold tracking-tight">{brand}</header>
      )}

      <div className="my-auto max-w-2xl pb-[min(30vw,32vh)] pt-10">
        <h1 className="font-heading text-[2.75rem] font-bold leading-[1.03] tracking-tight text-balance sm:text-7xl">
          <span className="sr-only">404: </span>
          {title}
        </h1>
        <p className="mt-5 max-w-md text-lg leading-relaxed">{description}</p>
        <Link
          href={action.href}
          className="mt-8 inline-flex h-12 items-center rounded-full bg-[var(--nf-fg)] px-7 text-base font-semibold text-[var(--nf-bg)] transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--nf-fg)]"
        >
          {action.label}
        </Link>
        {hint && <p className="mt-6 text-sm">{hint}</p>}
      </div>

      {/* Sized to the screen; the bottom and the right edge cut it off. */}
      <p
        aria-hidden
        className="pointer-events-none absolute inset-x-0 bottom-0 -z-10 translate-x-[6%] translate-y-[14%] select-none text-right font-heading font-extrabold leading-[0.72] tracking-tighter opacity-[0.16]"
        style={{ fontSize: "min(50vw, 62vh)" }}
      >
        404
      </p>
    </main>
  );
}

/** Ordexe's own mark and name, for the pages that are not a store's. */
export function OrdexeBrand({ href }: { href: string }) {
  return (
    <Link href={href} className="inline-flex items-center gap-3">
      <span className="shrink-0 rounded-full bg-[var(--nf-fg)] p-[3px]">
        {/* A plain img: next/image would add its script to the page for one logo. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/images/logo/logo.svg" alt="" width={32} height={32} className="size-8" />
      </span>
      Ordexe
    </Link>
  );
}
