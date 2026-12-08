# Ordexe web

The two Next.js apps for Ordexe, in one pnpm workspace:

- **`apps/dashboard`** (`ordexe.app`): the marketing site, sign-in and the
  merchant dashboard.
- **`apps/storefront`** (`<slug>.ordexe.app` and merchants' own domains):
  every store's public shop.

The API lives in [`../ordexe-api`](../ordexe-api). The apps and the API are
released together: a web build expects the API from the same release.

## Stack

- Next.js 16 (App Router) and React 19. This Next.js version changes some APIs
  and conventions; read `apps/dashboard/node_modules/next/dist/docs/` before
  changing routing, caching or the proxy.
- Tailwind CSS 4 and shadcn/ui (Radix) components
- TanStack Query for server data, Zustand for client state (cart, list filters, onboarding)
- React Hook Form with Zod for forms
- pnpm workspace with Turborepo for tasks; Vitest for the shared package, the dashboard and the storefront

## Layout

```
apps/
  dashboard/              ordexe.app
    src/app/(app)/admin/      merchant dashboard: /admin/stores/:storeId/...
    src/app/(auth)/           sign-in, sign-up, sign-out
    src/app/pricing, ...      marketing and legal pages
    src/proxy.ts              sign-in redirects
  storefront/             store hosts
    src/app/[storeSlug]/      home, category, product, search, cart,
                              checkout, order and invoice pages
    src/components/features/storefront/
    src/proxy.ts              host routing: store subdomains, custom domains
packages/
  shared/   @ordexe/shared    types, host and URL rules, reserved slugs, money
                              formatting, API client, public storefront API + hooks
  ui/       @ordexe/ui        shadcn primitives, theme CSS, cn()
  commerce/ @ordexe/commerce  components both apps render: CheckoutForm and its
                              cards, InvoiceView
```

Packages ship TypeScript source; the apps compile them (`transpilePackages`).
Import them by subpath, for example `@ordexe/ui/components/button` or
`@ordexe/shared/lib/format`. Layers only point down: `shared` ← `ui` ←
`commerce` ← apps, and the apps never import each other. ESLint enforces this
(`eslint.config.mjs`).

Versions both apps must share (Next, React, TanStack Query, Tailwind, ...)
are pinned once in the `catalog:` of `pnpm-workspace.yaml`.

## Getting started

You need Node 24 and pnpm, and the API running on `http://localhost:5000`
(see the API README).

```bash
pnpm install
cp apps/dashboard/.env.example apps/dashboard/.env      # then fill in the values
cp apps/storefront/.env.example apps/storefront/.env
pnpm dev                  # dashboard on :3000, storefront on :3001
```

`pnpm dev:dashboard` or `pnpm dev:storefront` runs one of them.

### Environment

Each app reads its own `.env`.

| Variable | Dev value | App | Notes |
|---|---|---|---|
| `NEXT_PUBLIC_API_BASE_URL` | `http://localhost:5000/api` | both | The API, as the browser reaches it |
| `NEXT_PUBLIC_APP_URL` | `http://localhost:3000` | both | The dashboard. The storefront links to it and lets only it frame a store (design preview) |
| `NEXT_PUBLIC_STOREFRONT_URL` | `http://localhost:3001` | both | The storefront's origin at its root; store links take its scheme and port. `https://ordexe.app` in production |
| `NEXT_PUBLIC_STOREFRONT_ROOT_DOMAIN` | empty | both | Empty = path mode: stores at `localhost:3001/<slug>`. `localhost` for `<slug>.localhost:3001`; `ordexe.app` in production |
| `NEXT_PUBLIC_GOOGLE_CLIENT_ID` | | dashboard | The same Google client ID the API uses |
| `STOREFRONT_RESOLVE_BASE_URL` | empty | storefront | Server only. API base for host lookups, e.g. `http://api:5000/api` in Docker. Falls back to `NEXT_PUBLIC_API_BASE_URL` |
| `INTERNAL_API_TOKEN` | empty | both | Server only. Must match the API's value so server-side calls aren't rate limited as one client. Required in production |

`NEXT_PUBLIC_*` values are compiled into the build. Changing them means
rebuilding, not just restarting.

The API needs matching values: `FRONTEND_URL` (the dashboard), `STOREFRONT_URL`
and `STOREFRONT_ROOT_DOMAIN`.

Sign-in is Google only. In the Google Cloud console, add
`http://localhost:3000` to the OAuth client's authorised JavaScript origins.

## Scripts

Run from the repository root:

```bash
pnpm dev                 # both apps
pnpm build               # both apps, one after the other (standalone output)
pnpm lint                # ESLint, whole workspace
pnpm typecheck           # every app and package
pnpm test                # Vitest (packages/shared, apps/dashboard, apps/storefront)
pnpm check               # lint + typecheck + test: what to run before pushing
```

Tasks run through Turborepo (`turbo.json`). Results are cached in `.turbo`:
a task whose files, dependencies and `NEXT_PUBLIC_*` values haven't changed
is replayed instead of run (`>>> FULL TURBO`). A change in a package re-runs
the tasks of everything that depends on it. Add `--force` to ignore the
cache. Lint always runs, once, from the root, so the import boundaries in
`eslint.config.mjs` apply to every file.

Turbo runs tasks in strict env mode: a build sees `NEXT_PUBLIC_*` variables
and what Next.js reads from the app's `.env`, not other shell variables.

Run `pnpm build` in a clean shell. A shell that has the API's `.env` sourced
exports `NODE_ENV=development`, and that breaks the build:

```bash
env -i HOME=$HOME PATH=$PATH bash -c 'pnpm build'
```

The Dockerfiles build with pnpm directly (`pnpm --filter @ordexe/<app> build`);
the cache is for your machine and, later, CI.

Adding a shadcn component: `pnpm dlx shadcn@latest add <name> -c apps/dashboard`
writes it into `packages/ui`.

## How storefront URLs work

- **Path mode** (root domain empty, local development): stores live at
  `http://localhost:3001/<slug>`.
- **Host mode** (production, or `localhost` locally): `<slug>.ordexe.app` and
  merchants' custom domains. `apps/storefront/src/proxy.ts` asks the API which
  store a host belongs to and rewrites the request to `/[storeSlug]`. A store
  with a custom domain answers on both addresses; its pages and sitemap name
  the custom domain (the canonical host) so search engines list one.
  Reserved hosts (`shops.`, `api.`, ...) and unknown domains get the "not
  connected" page. The dashboard never serves store pages.

Links inside storefront components go through `useStorefrontPath`, which
gives the right URL in either mode. The dashboard builds store links with
`getStorefrontUrl` from `@ordexe/shared/lib/storefront-url`.

The dashboard's order form and the storefront's checkout are the same
`CheckoutForm` (`@ordexe/commerce`): the storefront supplies the shopper's
bag, the dashboard a product picker and its own save calls.

## Ids in URLs

Every row has an int `id` and a `publicId` (uuid). Addresses only ever carry
the publicId: `/admin/stores/<publicId>/products/<publicId>`, the API paths
the dashboard calls, invitation links and the storefront's order page.
Request bodies send int ids, and responses include both.

The route folders keep short names (`[storeId]`, `[orderId]`), but their
values are publicIds. Code says which one it holds: pages read
`const { storeId: storePublicId } = await params`, and services, hooks and
props take `storePublicId: string` for a publicId and `storeId: number` for
an int id. Store links take the publicId, e.g. `` `/admin/stores/${store.publicId}` ``.

## Auth in the browser

The API sets an httpOnly `accessToken` cookie after Google sign-in, and the
dashboard sends it with every request. The storefront never signs in: its
API calls are public and sent without cookies, and the API refuses
credentials from store origins. In the dashboard, the proxy and the member's
permission list (`<Access>`, `useCan`) only decide which pages and buttons are
shown; the API checks every permission itself.

## Deployment

Each app builds to a standalone Node server from the repository root
(`apps/<app>/Dockerfile`) and runs as the `dashboard` and `storefront`
services in the API's Docker Compose stack behind Caddy and Cloudflare.
Follow [`../ordexe-api/deploy/PRODUCTION-DEPLOY.md`](../ordexe-api/deploy/PRODUCTION-DEPLOY.md).
