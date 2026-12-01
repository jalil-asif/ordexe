<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## What this is

The web side of Ordexe, a multi-tenant e-commerce SaaS (stores, products, orders, customers, plans and billing). Two Next.js 16 apps in one pnpm + Turborepo workspace; the API is in `../ordexe-api` (NestJS, `:4000`, prefix `/api`) and is released together with the web build.

- `apps/dashboard` (`:3000`, `ordexe.app`): marketing and legal pages, Google sign-in, and the merchant dashboard at `/admin/stores/:storeId/...` (`storeId` is the store's publicId).
- `apps/storefront` (`:3001`, `<slug>.ordexe.app` and merchants' own domains): every store's public shop. `src/proxy.ts` rewrites a store host to `/<slug>/...`; in local dev it is `localhost:3001/<slug>`.
- `packages/shared` (`@ordexe/shared`): types, the API client, the public storefront API and hooks, host and URL rules, phone, money and WhatsApp helpers. Has the Vitest tests.
- `packages/ui` (`@ordexe/ui`): shadcn/Radix primitives, theme CSS, `PhoneInput`.
- `packages/commerce` (`@ordexe/commerce`): the checkout form and invoice pieces both apps use.

Stack: React 19, Tailwind 4, TanStack Query (server data), Zustand (cart, list filters, onboarding), React Hook Form + Zod. Next.js is installed per app, so its docs are at `apps/dashboard/node_modules/next/dist/docs/`.

## Run and check

```
pnpm install            # Node 24+ (nvm use 26 here; the default Node is older)
pnpm dev                # both apps (dev:dashboard / dev:storefront for one)
pnpm typecheck && pnpm lint && pnpm test      # or: pnpm check
```

Env lives in `apps/<app>/.env.local` (see `.env.example`); never print or commit real values. There is no Prettier here: match the surrounding style. Lint has 4 old warnings; don't add new ones.

## Conventions

- **The API is the source of truth.** Never mirror what it decides: plans, limits, prices and features come from the API (`usePlans()`, `useStoreEntitlements`, the user's `stores[].plan`), not from hard-coded values. The API enforces everything; the UI only shows it early.
- **Plan features in the dashboard:** show the control, locked, instead of hiding it. `PlanLockedButton` opens the upgrade dialog; `FeatureGuard` guards pages opened by URL; `usePlanLimitHandler` turns the API's `PLAN_LIMIT_REACHED` / `FEATURE_NOT_AVAILABLE` errors into that dialog. A downgrade warning lists everything lost (`DowngradeChanges`).
- **Order cap:** at the cap the dashboard locks "Create order" and shows a banner; the storefront shows "Orders are paused" with the bag saved, and reports the bag as a missed order (`useRecordMissedOrder`). Never offer a way around the cap, and never tell shoppers about plans.
- **Phones:** always `PhoneInput` (fixed `+880`, Bangladesh only for now); values are E.164 (`+8801712345678`). Validate with `@ordexe/shared/lib/phone`, never your own regex. One phone number is one customer.
- **Money and numbers:** `formatMoney` / `formatNumber` from `@ordexe/shared/lib/format`; no `toLocaleString` or `Intl`.
- **Server data** goes through a service in `src/services`, a hook in `src/hooks` (TanStack Query, with keys invalidated after writes), then components. Forms use React Hook Form with a zod schema in `src/schemas`; show an API field error on its field, not only in a toast.
- **Components:** features live in `src/components/features/<area>`; shared primitives in `@ordexe/ui`. Reuse them before adding new ones. Simple, readable code; no abstractions for one use.
- **Images** go through `MediaImage`; uploads use R2 presigned URLs via the API.

## Don't

- Commit or push unless the user says so, each time.
- Sign in to Google or any production identity provider, or point the apps at a production API.
- Add Prettier or reformat files you didn't change.
