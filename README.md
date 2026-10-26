# Ordexe web

The Next.js app for Ordexe: the marketing site, the merchant dashboard, the
platform admin pages and every store's public storefront.

The API lives in [`../ordexe-api`](../ordexe-api). The two are released
together: a web build expects the API from the same release.

## Stack

- Next.js 16 (App Router) and React 19. This Next.js version changes some APIs
  and conventions; read `node_modules/next/dist/docs/` before changing routing,
  caching or the proxy.
- Tailwind CSS 4 and shadcn/ui (Radix) components
- TanStack Query for server data, Zustand for client state (cart, list filters, onboarding)
- React Hook Form with Zod for forms
- pnpm

## Getting started

You need Node 24 and pnpm, and the API running on `http://localhost:5000`
(see the API README).

```bash
pnpm install
cp .env.example .env      # then fill in the values below
pnpm dev                  # http://localhost:3000
```

### Environment

| Variable | Example | Notes |
|---|---|---|
| `NEXT_PUBLIC_API_BASE_URL` | `http://localhost:5000/api` | The API, as the browser reaches it |
| `NEXT_PUBLIC_APP_URL` | `http://localhost:3000` | This app's own URL |
| `NEXT_PUBLIC_GOOGLE_CLIENT_ID` | | The same Google client ID the API uses |
| `NEXT_PUBLIC_STOREFRONT_ROOT_DOMAIN` | empty | Empty = path mode: stores at `/<slug>`. `localhost` tests `<slug>.localhost:3000`; `ordexe.app` in production |
| `STOREFRONT_RESOLVE_BASE_URL` | empty | Server only. The API base for host lookups from the proxy, e.g. `http://api:5000/api` in Docker. Falls back to `NEXT_PUBLIC_API_BASE_URL` |
| `INTERNAL_API_TOKEN` | empty | Server only. Must match the API's value so server-rendered storefront pages aren't rate limited as one client. Required in production |

`NEXT_PUBLIC_*` values are compiled into the build. Changing them means
rebuilding, not just restarting.

Sign-in is Google only. In the Google Cloud console, add
`http://localhost:3000` to the OAuth client's authorised JavaScript origins.

## Scripts

```bash
pnpm dev                 # development server
pnpm build               # production build (standalone output)
pnpm start               # serve the production build
pnpm lint                # ESLint
npx tsc --noEmit -p .    # type check
```

Run `pnpm build` in a clean shell. A shell that has the API's `.env` sourced
exports `NODE_ENV=development`, and that breaks the build:

```bash
env -i HOME=$HOME PATH=$PATH bash -c 'pnpm build'
```

## Project layout

```
src/
  app/
    (app)/admin/            merchant dashboard: /admin/stores/:storeId/...
    (app)/admin/platform/   platform admin (payment requests, stores, users)
    (app)/onboarding/       create the first store
    (app)/invitations/      accept a team invitation
    (auth)/                 sign-in, sign-up, sign-out
    [storeSlug]/            public storefront: home, category, product, cart,
                            checkout, search, order and invoice pages
    pricing, terms, ...     marketing and legal pages
  components/
    ui/                     shadcn/ui primitives
    features/<area>/        feature components (orders, products, dashboard, storefront, ...)
  hooks/                    TanStack Query hooks, one file per area
  services/                 API calls (axios), one file per area
  types/                    shared TypeScript types matching API responses
  schemas/                  Zod form schemas
  store/                    Zustand stores (cart, list filters, onboarding)
  lib/                      helpers (formatting, WhatsApp links, storefront paths)
  proxy.ts                  host routing: app host vs store subdomains vs custom domains
```

### How storefront URLs work

- **Path mode** (`NEXT_PUBLIC_STOREFRONT_ROOT_DOMAIN` empty, local
  development): stores live at `http://localhost:3000/<slug>`.
- **Host mode** (production): `<slug>.ordexe.app` and merchants' custom
  domains. `src/proxy.ts` asks the API which store a host belongs to and
  rewrites the request to `/[storeSlug]`. In production, `ordexe.app/<slug>`
  redirects to the store's subdomain.

Links inside storefront components go through `useStorefrontPath`, which
gives the right URL in either mode. Components that use it need a
`StorefrontBaseProvider` above them. The admin order form reuses the
storefront checkout and provides one in path mode.

### Auth in the browser

The API sets an httpOnly `accessToken` cookie after Google sign-in, and the web
app sends it with every request. The proxy and the `RoleGuard` component only
decide which pages are shown. The API checks every permission itself.

## Deployment

The app builds to a standalone Node server (see `Dockerfile`) and runs as the
`web` service in the API's Docker Compose stack behind Caddy and Cloudflare.
Follow [`../ordexe-api/deploy/README.md`](../ordexe-api/deploy/README.md).
