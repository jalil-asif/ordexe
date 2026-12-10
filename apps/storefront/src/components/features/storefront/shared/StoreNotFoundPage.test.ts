import { createElement, type FC, type ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import type { StorefrontBase } from "@ordexe/shared/lib/storefront-path";

vi.mock("@ordexe/ui/components/media-image", () => ({
  MediaImage: ({ alt, src }: { alt: string; src: string }) => createElement("img", { alt, src }),
}));

import StoreNotFound from "./StoreNotFoundPage";
import { StorefrontBaseProvider } from "./StorefrontBaseProvider";
import {
  StoreSummaryProvider,
  type StoreSummary,
} from "./StoreSummaryProvider";

const BaseProvider = StorefrontBaseProvider as FC<{ value: StorefrontBase; children?: ReactNode }>;
const SummaryProvider = StoreSummaryProvider as FC<{ value: StoreSummary | null; children?: ReactNode }>;

const path: StorefrontBase = { mode: "path", slug: "shapla", host: null, canonicalHost: null };
const host: StorefrontBase = { mode: "host", slug: "shapla", host: "shapla.ordexe.app", canonicalHost: null };

const aStore = (rest: Partial<StoreSummary> = {}): StoreSummary => ({
  name: "Shapla Lifestyle",
  brandColor: "#0f766e",
  ...rest,
});

const render = (summary: StoreSummary | null, base = path) =>
  renderToStaticMarkup(
    createElement(BaseProvider, { value: base }, createElement(SummaryProvider, { value: summary }, createElement(StoreNotFound))),
  );

describe("a missing page inside a store", () => {
  it("is the store's own page: its name, on its colour", () => {
    const html = render(aStore());

    expect(html).toContain("isn&#x27;t here"); // the headline
    expect(html).toContain("Shapla Lifestyle");
    expect(html).toContain("--nf-bg:#0f766e");
    expect(html).toContain("--nf-fg:#FFFFFF"); // white reads on teal
  });

  it("switches to dark type on a light store colour", () => {
    expect(render(aStore({ brandColor: "#FFD60A" }))).toContain("--nf-fg:#1C2B33");
  });

  it("shows the logo when the store has one, and its initials when it has not", () => {
    expect(render(aStore())).toContain(">SH<");

    const html = render(aStore({ logo: "https://img.example/logo.png" }));
    expect(html).toContain('src="https://img.example/logo.png"');
    expect(html).not.toContain(">SH<");
  });

  it("goes back to the store's home, which is / on the store's own address", () => {
    expect(render(aStore())).toMatch(/<a [^>]*href="\/shapla"[^>]*>(?:(?!<\/a>)[\s\S])*Continue shopping/);
    expect(render(aStore(), host)).toMatch(/<a [^>]*href="\/"[^>]*>(?:(?!<\/a>)[\s\S])*Continue shopping/);
  });

  it("is still a page while the API is down: no store details, a way back", () => {
    const html = render(null);

    expect(html).toContain("isn&#x27;t here");
    expect(html).toContain("Continue shopping");
    expect(html).toContain("--nf-bg:#0066FF"); // Ordexe's own blue
    expect(html).not.toContain("Shapla Lifestyle");
  });
});
